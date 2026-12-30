use std::sync::Arc;

use axum::{
    body::Bytes,
    extract::State,
    http::HeaderMap,
    Json,
};
use serde_json::{json, Value};
use tempfile::TempDir;
use uuid::Uuid;

use crate::domain::error::ApiError;
use crate::domain::models::{EvaluateRequest, EvaluateResponse};
use crate::languages::LanguageDriver;
use crate::sandbox::checker::compile_checker;
use crate::sandbox::compiler::prepare_and_compile;
use crate::sandbox::runner::execute_test_case;
use crate::security::hmac::verify_request_signature;
use crate::security::validator::validate_evaluate_request;

use super::routes::AppState;

pub async fn health(State(state): State<AppState>) -> Json<Value> {
    Json(json!({
        "status": "ok",
        "service": "mcpcbox",
        "languages": state.registry.supported_codes(),
        "available_slots": state.semaphore.available_permits(),
    }))
}

pub async fn evaluate(
    State(state): State<AppState>,
    headers: HeaderMap,
    body: Bytes,
) -> Result<Json<EvaluateResponse>, ApiError> {
    let request_id = extract_request_id(&headers);
    verify_auth(&state, &headers, &body, &request_id)?;
    let payload: EvaluateRequest = serde_json::from_slice(&body)
        .map_err(|_| ApiError::bad_request(request_id.clone(), "Malformed JSON payload"))?;
    validate_evaluate_request(&payload, &state.registry)
        .map_err(|msg| ApiError::bad_request(request_id.clone(), msg))?;
    let driver = state.registry.get(&payload.language)
        .ok_or_else(|| ApiError::bad_request(request_id.clone(), "Unsupported language"))?;
    let _permit = state.semaphore.acquire().await
        .map_err(|_| ApiError::internal(request_id.clone(), "Concurrency limiter closed"))?;
    run_evaluation(request_id, driver, payload).await.map(Json)
}

fn extract_request_id(headers: &HeaderMap) -> String {
    headers
        .get("x-request-id")
        .and_then(|v| v.to_str().ok())
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| Uuid::new_v4().to_string())
}

fn verify_auth(
    state: &AppState,
    headers: &HeaderMap,
    body: &[u8],
    request_id: &str,
) -> Result<(), ApiError> {
    let Some(secret) = &state.secret else {
        return Ok(());
    };
    let ts = headers.get("x-mcpcbox-timestamp").and_then(|v| v.to_str().ok());
    let sig = headers.get("x-mcpcbox-signature").and_then(|v| v.to_str().ok());
    verify_request_signature(secret, ts, sig, body)
        .map_err(|msg| ApiError::unauthorized(request_id.to_string(), msg))
}

async fn run_evaluation(
    request_id: String,
    driver: Arc<dyn LanguageDriver>,
    payload: EvaluateRequest,
) -> Result<EvaluateResponse, ApiError> {
    let err_id = request_id.clone();
    tokio::task::spawn_blocking(move || evaluate_blocking(request_id, driver.as_ref(), payload))
        .await
        .map_err(|e| ApiError::internal(err_id.clone(), format!("Join error: {e}")))?
        .map_err(|e| ApiError::internal(err_id, e))
}

fn evaluate_blocking(
    request_id: String,
    driver: &dyn LanguageDriver,
    payload: EvaluateRequest,
) -> Result<EvaluateResponse, String> {
    let started = std::time::Instant::now();
    let work_dir = create_isolated_dir()?;
    let compile = prepare_and_compile(work_dir.path(), driver, &payload.source_code)?;
    if !compile.success {
        return Ok(EvaluateResponse { request_id, compiled: false, compile_output: compile.message, compile_time_ms: compile.compile_time_ms, total_time_ms: started.elapsed().as_millis() as u64, results: vec![] });
    }
    let checker_bin = payload.checker_code.as_deref()
        .filter(|c| !c.trim().is_empty())
        .map(|code| compile_checker(work_dir.path(), code))
        .transpose()?;
    let run_spec = driver.run_spec(work_dir.path());
    let results = payload.test_cases.iter()
        .map(|tc| execute_test_case(&run_spec, checker_bin.as_deref(), &tc.stdin, &tc.expected_output, payload.time_limit_ms, payload.memory_limit_kb))
        .collect();
    Ok(EvaluateResponse { request_id, compiled: true, compile_output: None, compile_time_ms: compile.compile_time_ms, total_time_ms: started.elapsed().as_millis() as u64, results })
}

fn create_isolated_dir() -> Result<TempDir, String> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    TempDir::new_in(base).map_err(|e| format!("TempDir error: {e}"))
}
