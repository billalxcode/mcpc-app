mod judge;
mod models;
mod sandbox;

use std::net::SocketAddr;

use axum::{routing::{get, post}, Json, Router};
use serde_json::{json, Value};
use tracing_subscriber::EnvFilter;

use crate::judge::{evaluate, AppState};

async fn health() -> Json<Value> {
    Json(json!({
        "status": "ok",
        "service": "mcpcbox"
    }))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env().add_directive("info".parse().unwrap()))
        .init();

    let auth_token = std::env::var("MCPCBOX_TOKEN")
        .ok()
        .filter(|t| !t.is_empty());

    let state = AppState { auth_token };

    let app = Router::new()
        .route("/health", get(health))
        .route("/evaluate", post(evaluate))
        .with_state(state);

    let addr_str = std::env::var("MCPCBOX_ADDR").unwrap_or_else(|_| "0.0.0.0:2359".to_string());
    let addr: SocketAddr = addr_str.parse().expect("Invalid MCPCBOX_ADDR");

    tracing::info!("mcpcbox listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");

    axum::serve(listener, app)
        .await
        .expect("Server error");
}

#[cfg(test)]
mod tests {
    use super::models::Verdict;
    use super::sandbox::{compare_outputs, compile_cpp, run_binary_sandboxed};
    use tempfile::TempDir;

    #[test]
    fn normalizes_trailing_whitespace_and_newlines() {
        assert!(compare_outputs("3  \r\n\n", "3\n"));
        assert!(!compare_outputs("4\n", "3\n"));
    }

    #[test]
    fn compiles_and_executes_cpp_accepted_and_wrong_answer() {
        let dir = TempDir::new().unwrap();
        let code = r#"
            #include <iostream>
            using namespace std;
            int main() {
                long long a, b;
                cin >> a >> b;
                cout << a + b << "\n";
                return 0;
            }
        "#;

        let compile = compile_cpp(dir.path(), "cpp20", code).unwrap();
        assert!(compile.success);

        let bin = dir.path().join("main");
        let ac = run_binary_sandboxed(&bin, "2 3\n", "5\n", 1000, 262144);
        assert_eq!(ac.verdict, Verdict::Accepted);

        let wa = run_binary_sandboxed(&bin, "2 3\n", "6\n", 1000, 262144);
        assert_eq!(wa.verdict, Verdict::WrongAnswer);
    }

    #[test]
    fn detects_compilation_error() {
        let dir = TempDir::new().unwrap();
        let compile = compile_cpp(dir.path(), "cpp20", "int main() { broken }").unwrap();
        assert!(!compile.success);
        assert!(compile.message.is_some());
    }

    #[test]
    fn detects_time_limit_exceeded() {
        let dir = TempDir::new().unwrap();
        let code = "int main() { while (true) {} return 0; }";
        let compile = compile_cpp(dir.path(), "cpp20", code).unwrap();
        assert!(compile.success);

        let bin = dir.path().join("main");
        let tle = run_binary_sandboxed(&bin, "", "", 200, 262144);
        assert_eq!(tle.verdict, Verdict::TimeLimitExceeded);
    }

    #[test]
    fn detects_runtime_error() {
        let dir = TempDir::new().unwrap();
        let code = "int main() { return 1; }";
        let compile = compile_cpp(dir.path(), "cpp20", code).unwrap();
        assert!(compile.success);

        let bin = dir.path().join("main");
        let re = run_binary_sandboxed(&bin, "", "", 1000, 262144);
        assert_eq!(re.verdict, Verdict::RuntimeError);
    }
}
