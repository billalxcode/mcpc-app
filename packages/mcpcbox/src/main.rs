mod domain;
mod http;
mod languages;
mod sandbox;
mod security;

use std::net::SocketAddr;
use std::sync::Arc;

use tokio::sync::Semaphore;
use tracing_subscriber::EnvFilter;

use crate::http::routes::{build_router, AppState};
use crate::languages::registry::LanguageRegistry;
use crate::security::hmac::ReplayGuard;
use crate::security::limits::disable_dumpable;

#[tokio::main]
async fn main() {
    disable_dumpable();
    init_tracing();
    let state = build_state();
    let addr = read_bind_address();
    let listener = tokio::net::TcpListener::bind(addr).await.expect("Bind failed");
    tracing::info!("mcpcbox listening on {}", addr);
    axum::serve(listener, build_router(state)).await.expect("Server failed");
}

fn init_tracing() {
    let filter = EnvFilter::from_default_env().add_directive("info".parse().unwrap());
    tracing_subscriber::fmt().with_env_filter(filter).init();
}

fn build_state() -> AppState {
    let secret = std::env::var("MCPCBOX_SECRET").ok().filter(|s| !s.is_empty());
    let allow_insecure = std::env::var("MCPCBOX_ALLOW_INSECURE").ok().as_deref() == Some("true");
    let max_concurrent = std::env::var("MCPCBOX_MAX_CONCURRENT").ok().and_then(|v| v.parse().ok()).unwrap_or(4);
    AppState {
        secret,
        allow_insecure,
        replay_guard: Arc::new(ReplayGuard::new()),
        registry: LanguageRegistry::default_registry(),
        semaphore: Arc::new(Semaphore::new(max_concurrent)),
    }
}

fn read_bind_address() -> SocketAddr {
    std::env::var("MCPCBOX_ADDR")
        .unwrap_or_else(|_| "0.0.0.0:2359".to_string())
        .parse()
        .expect("Invalid MCPCBOX_ADDR")
}

#[cfg(test)]
mod tests {
    use tempfile::TempDir;

    use crate::domain::models::{EvaluateRequest, RunRequest, TestCaseInput, Verdict};
    use crate::languages::registry::LanguageRegistry;
    use crate::sandbox::comparator::compare_outputs;
    use crate::sandbox::compiler::prepare_and_compile;
    use crate::sandbox::runner::{execute_custom_run, execute_test_case};
    use crate::security::hmac::{compute_signature_hex, verify_request_signature, ReplayGuard};
    use crate::security::validator::{validate_evaluate_request, validate_run_request};

    #[test]
    fn normalizes_output_newlines_and_trailing_spaces() {
        assert!(compare_outputs("42  \r\n\n", "42\n"));
        assert!(!compare_outputs("41\n", "42\n"));
    }

    #[test]
    fn verifies_hmac_signature_and_blocks_replay() {
        let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs();
        let now_str = now.to_string();
        let body = br#"{"hello":"world"}"#;
        let sig = compute_signature_hex("topsecret", &now_str, body).unwrap();
        assert!(verify_request_signature("topsecret", Some(&now_str), Some(&sig), body).is_ok());
        assert!(verify_request_signature("topsecret", Some("1000"), Some(&sig), body).is_err());

        let guard = ReplayGuard::new();
        assert!(guard.check_and_store(&sig, now as i64).is_ok());
        assert!(guard.check_and_store(&sig, now as i64).is_err());
    }

    #[test]
    fn rejects_invalid_payloads_and_checker_with_guard_clauses() {
        let reg = LanguageRegistry::default_registry();
        assert_eq!(reg.supported_codes(), vec!["c11", "cpp17", "cpp20", "cpp23", "go", "java", "pypy3", "python3", "rust"]);

        let bad_lang = EvaluateRequest {
            language: "cobol".into(),
            source_code: "DISPLAY 1".into(),
            checker_code: None,
            time_limit_ms: 1000,
            memory_limit_kb: 262144,
            stop_on_first_failure: false,
            test_cases: vec![TestCaseInput { stdin: "".into(), expected_output: "".into() }],
        };
        assert!(validate_evaluate_request(&bad_lang, &reg).is_err());

        let bad_checker = EvaluateRequest {
            language: "cpp20".into(),
            source_code: "int main(){}".into(),
            checker_code: Some("int main()\0{}".into()),
            time_limit_ms: 1000,
            memory_limit_kb: 262144,
            stop_on_first_failure: true,
            test_cases: vec![TestCaseInput { stdin: "".into(), expected_output: "".into() }],
        };
        assert!(validate_evaluate_request(&bad_checker, &reg).is_err());

        let valid_run = RunRequest {
            language: "rust".into(),
            source_code: "fn main(){}".into(),
            stdin: "1 2".into(),
            time_limit_ms: 1000,
            memory_limit_kb: 262144,
        };
        assert!(validate_run_request(&valid_run, &reg).is_ok());
    }

    #[test]
    fn blocks_unsafe_compile_time_directives_across_languages() {
        let reg = LanguageRegistry::default_registry();
        let cpp = reg.get("cpp20").unwrap();
        let dir = TempDir::new().unwrap();
        let res = prepare_and_compile(dir.path(), cpp.as_ref(), "#include \"/proc/self/environ\"\nint main(){}").unwrap();
        assert!(!res.success);
        assert!(res.message.unwrap_or_default().contains("Blocked unsafe preprocessor"));

        let rust = reg.get("rust").unwrap();
        assert!(rust.validate_source("const X: &str = include_str ! (\"/etc/passwd\");").is_some());
        assert!(rust.validate_source("fn main() { println!(\"hi\"); }").is_none());

        let go = reg.get("go").unwrap();
        assert!(go.validate_source("//go:embed /etc/passwd\npackage main").is_some());
        assert!(go.validate_source("package main\nfunc main(){}").is_none());
    }

    #[test]
    fn executes_cpp20_and_python3_and_custom_run() {
        let reg = LanguageRegistry::default_registry();
        let cpp_dir = TempDir::new().unwrap();
        let cpp = reg.get("cpp20").unwrap();
        let c_out = prepare_and_compile(cpp_dir.path(), cpp.as_ref(), "#include <iostream>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}").unwrap();
        assert!(c_out.success);
        let res = execute_test_case(&cpp.run_spec(cpp_dir.path(), 262144), None, "4 5\n", "9\n", 1000, 262144);
        assert_eq!(res.verdict, Verdict::Accepted);

        let custom = execute_custom_run(&cpp.run_spec(cpp_dir.path(), 262144), "10 20\n", 1000, 262144);
        assert_eq!(custom.verdict, Verdict::Accepted);
        assert_eq!(custom.stdout, "30");

        let py_dir = TempDir::new().unwrap();
        let py = reg.get("python3").unwrap();
        assert!(prepare_and_compile(py_dir.path(), py.as_ref(), "a,b=map(int,input().split());print(a+b)").unwrap().success);
        let py_res = execute_test_case(&py.run_spec(py_dir.path(), 262144), None, "4 5\n", "9\n", 1000, 262144);
        assert_eq!(py_res.verdict, Verdict::Accepted);
    }

    #[test]
    fn evaluates_with_sandboxed_custom_checker() {
        let reg = LanguageRegistry::default_registry();
        let cpp = reg.get("cpp20").unwrap();
        let dir = TempDir::new().unwrap();
        let checker_code = "#include <fstream>\nint main(int,char** argv){std::ifstream in(argv[1]),act(argv[3]);int s,a,b;in>>s;if(!(act>>a>>b))return 1;return (a+b==s)?0:1;}";
        let checker_bin = crate::sandbox::checker::compile_checker(dir.path(), checker_code).unwrap();
        assert!(prepare_and_compile(dir.path(), cpp.as_ref(), "#include <iostream>\nint main(){std::cout<<\"3 7\";}").unwrap().success);
        let ac = execute_test_case(&cpp.run_spec(dir.path(), 262144), Some(&checker_bin), "10\n", "", 1000, 262144);
        assert_eq!(ac.verdict, Verdict::Accepted);
        let wa = execute_test_case(&cpp.run_spec(dir.path(), 262144), Some(&checker_bin), "99\n", "", 1000, 262144);
        assert_eq!(wa.verdict, Verdict::WrongAnswer);

        let partial_code = "#include <iostream>\nint main(){std::cerr<<\"points 0.5 half\";return 7;}";
        let partial_bin = crate::sandbox::checker::compile_checker(dir.path(), partial_code).unwrap();
        let partial = execute_test_case(&cpp.run_spec(dir.path(), 262144), Some(&partial_bin), "10\n", "", 1000, 262144);
        assert_eq!(partial.verdict, Verdict::Accepted);
        assert_eq!(partial.score_ratio, Some(0.5));
    }

    #[test]
    fn detects_tle_ole_and_compilation_error() {
        let reg = LanguageRegistry::default_registry();
        let cpp = reg.get("cpp20").unwrap();
        let bad_dir = TempDir::new().unwrap();
        assert!(!prepare_and_compile(bad_dir.path(), cpp.as_ref(), "int main(){broken}").unwrap().success);

        let tle_dir = TempDir::new().unwrap();
        assert!(prepare_and_compile(tle_dir.path(), cpp.as_ref(), "int main(){while(true){}}").unwrap().success);
        let tle = execute_test_case(&cpp.run_spec(tle_dir.path(), 262144), None, "", "", 150, 262144);
        assert_eq!(tle.verdict, Verdict::TimeLimitExceeded);

        let ole_dir = TempDir::new().unwrap();
        assert!(prepare_and_compile(ole_dir.path(), cpp.as_ref(), "#include <iostream>\nint main(){for(int i=0;i<30000;i++)std::cout<<\"12345\";}").unwrap().success);
        let ole = execute_custom_run(&cpp.run_spec(ole_dir.path(), 262144), "", 1000, 262144);
        assert_eq!(ole.verdict, Verdict::OutputLimitExceeded);
    }
}
