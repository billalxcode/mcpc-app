use axum::{
    extract::State,
    http::{HeaderMap, StatusCode},
    Json,
};
use tempfile::TempDir;

use crate::models::{EvaluateRequest, EvaluateResponse, TestCaseResult};
use crate::sandbox::{compile_cpp, run_binary_sandboxed};

#[derive(Clone)]
pub struct AppState {
    pub auth_token: Option<String>,
}

pub async fn evaluate(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<EvaluateRequest>,
) -> Result<Json<EvaluateResponse>, (StatusCode, String)> {
    if let Some(expected_token) = &state.auth_token {
        let provided = headers
            .get("x-mcpcbox-token")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");

        if provided != expected_token {
            return Err((StatusCode::UNAUTHORIZED, "Unauthorized".to_string()));
        }
    }

    let response = tokio::task::spawn_blocking(move || -> Result<EvaluateResponse, String> {
        let work_dir = TempDir::new().map_err(|e| format!("TempDir error: {e}"))?;
        let compile = compile_cpp(work_dir.path(), &payload.language, &payload.source_code)?;

        if !compile.success {
            return Ok(EvaluateResponse {
                compiled: false,
                compile_output: compile.message,
                results: vec![],
            });
        }

        let binary_path = work_dir.path().join("main");
        let mut results = Vec::with_capacity(payload.test_cases.len());

        for tc in &payload.test_cases {
            let outcome = run_binary_sandboxed(
                &binary_path,
                &tc.stdin,
                &tc.expected_output,
                payload.time_limit_ms,
                payload.memory_limit_kb,
            );

            results.push(TestCaseResult {
                verdict: outcome.verdict,
                time_ms: outcome.time_ms,
                memory_kb: outcome.memory_kb,
            });
        }

        Ok(EvaluateResponse {
            compiled: true,
            compile_output: None,
            results,
        })
    })
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Task join error: {e}")))?
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))?;

    Ok(Json(response))
}
