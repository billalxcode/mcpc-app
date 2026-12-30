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

#[tokio::main]
async fn main() {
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
    let max_concurrent = std::env::var("MCPCBOX_MAX_CONCURRENT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(4);
    AppState { secret, registry: LanguageRegistry::default_registry(), semaphore: Arc::new(Semaphore::new(max_concurrent)) }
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

    use crate::domain::models::{EvaluateRequest, TestCaseInput, Verdict};
    use crate::languages::registry::LanguageRegistry;
    use crate::sandbox::comparator::compare_outputs;
    use crate::sandbox::compiler::prepare_and_compile;
    use crate::sandbox::runner::execute_test_case;
    use crate::security::hmac::{compute_signature_hex, verify_request_signature};
    use crate::security::validator::validate_evaluate_request;

    #[test]
    fn normalizes_output_newlines_and_trailing_spaces() {
        assert!(compare_outputs("42  \r\n\n", "42\n"));
        assert!(!compare_outputs("41\n", "42\n"));
    }

    #[test]
    fn verifies_hmac_signature_and_rejects_expired_timestamp() {
        let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs().to_string();
        let body = br#"{"hello":"world"}"#;
        let sig = compute_signature_hex("topsecret", &now, body).unwrap();
        assert!(verify_request_signature("topsecret", Some(&now), Some(&sig), body).is_ok());
        assert!(verify_request_signature("topsecret", Some("1000"), Some(&sig), body).is_err());
        assert!(verify_request_signature("topsecret", Some(&now), Some("bad"), body).is_err());
    }

    #[test]
    fn rejects_invalid_payloads_with_guard_clauses() {
        let reg = LanguageRegistry::default_registry();
        let req = EvaluateRequest {
            language: "rust".into(),
            source_code: "fn main(){}".into(),
            checker_code: None,
            time_limit_ms: 1000,
            memory_limit_kb: 262144,
            test_cases: vec![TestCaseInput { stdin: "".into(), expected_output: "".into() }],
        };
        assert!(validate_evaluate_request(&req, &reg).is_err());
    }

    #[test]
    fn executes_cpp20_and_python3_submissions() {
        let reg = LanguageRegistry::default_registry();
        let cpp_dir = TempDir::new().unwrap();
        let cpp = reg.get("cpp20").unwrap();
        let c_out = prepare_and_compile(cpp_dir.path(), cpp.as_ref(), "#include <iostream>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}").unwrap();
        assert!(c_out.success);
        let res = execute_test_case(&cpp.run_spec(cpp_dir.path()), None, "4 5\n", "9\n", 1000, 262144);
        assert_eq!(res.verdict, Verdict::Accepted);

        let py_dir = TempDir::new().unwrap();
        let py = reg.get("python3").unwrap();
        assert!(prepare_and_compile(py_dir.path(), py.as_ref(), "a,b=map(int,input().split());print(a+b)").unwrap().success);
        let py_res = execute_test_case(&py.run_spec(py_dir.path()), None, "4 5\n", "9\n", 1000, 262144);
        assert_eq!(py_res.verdict, Verdict::Accepted);
    }

    #[test]
    fn evaluates_with_custom_checker() {
        let reg = LanguageRegistry::default_registry();
        let cpp = reg.get("cpp20").unwrap();
        let dir = TempDir::new().unwrap();
        let checker_code = "#include <fstream>\nint main(int,char** argv){std::ifstream in(argv[1]),act(argv[3]);int s,a,b;in>>s;if(!(act>>a>>b))return 1;return (a+b==s)?0:1;}";
        let checker_bin = crate::sandbox::checker::compile_checker(dir.path(), checker_code).unwrap();
        assert!(prepare_and_compile(dir.path(), cpp.as_ref(), "#include <iostream>\nint main(){std::cout<<\"3 7\";}").unwrap().success);
        let ac = execute_test_case(&cpp.run_spec(dir.path()), Some(&checker_bin), "10\n", "", 1000, 262144);
        assert_eq!(ac.verdict, Verdict::Accepted);
        let wa = execute_test_case(&cpp.run_spec(dir.path()), Some(&checker_bin), "99\n", "", 1000, 262144);
        assert_eq!(wa.verdict, Verdict::WrongAnswer);
    }

    #[test]
    fn detects_tle_and_compilation_error() {
        let reg = LanguageRegistry::default_registry();
        let cpp = reg.get("cpp20").unwrap();
        let bad_dir = TempDir::new().unwrap();
        assert!(!prepare_and_compile(bad_dir.path(), cpp.as_ref(), "int main(){broken}").unwrap().success);

        let tle_dir = TempDir::new().unwrap();
        assert!(prepare_and_compile(tle_dir.path(), cpp.as_ref(), "int main(){while(true){}}").unwrap().success);
        let tle = execute_test_case(&cpp.run_spec(tle_dir.path()), None, "", "", 150, 262144);
        assert_eq!(tle.verdict, Verdict::TimeLimitExceeded);
    }
}
