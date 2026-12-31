use std::path::Path;
use std::sync::Arc;

use axum::{body::Bytes, extract::State, http::HeaderMap, Json};
use serde_json::{json, Value};
use tempfile::TempDir;
use uuid::Uuid;

use crate::domain::error::ApiError;
use crate::domain::models::{EvaluateRequest, EvaluateResponse, RunRequest, RunResponse, TestCaseResult, Verdict};
use crate::languages::LanguageDriver;
use crate::sandbox::checker::compile_checker;
use crate::sandbox::compiler::prepare_and_compile;
use crate::sandbox::runner::{execute_custom_run, execute_test_case};
use crate::security::hmac::{current_unix_secs, verify_request_signature};
use crate::security::validator::{validate_evaluate_request, validate_run_request};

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
    let driver = resolve_driver(&state, &payload.language, &request_id)?;
    let _permit = acquire_slot(&state, &request_id).await?;
    run_blocking(request_id, move |id| evaluate_blocking(id, driver.as_ref(), payload)).await.map(Json)
}

pub async fn run_sample(
    State(state): State<AppState>,
    headers: HeaderMap,
    body: Bytes,
) -> Result<Json<RunResponse>, ApiError> {
    let request_id = extract_request_id(&headers);
    verify_auth(&state, &headers, &body, &request_id)?;
    let payload: RunRequest = serde_json::from_slice(&body)
        .map_err(|_| ApiError::bad_request(request_id.clone(), "Malformed JSON payload"))?;
    validate_run_request(&payload, &state.registry)
        .map_err(|msg| ApiError::bad_request(request_id.clone(), msg))?;
    let driver = resolve_driver(&state, &payload.language, &request_id)?;
    let _permit = acquire_slot(&state, &request_id).await?;
    run_blocking(request_id, move |id| run_sample_blocking(id, driver.as_ref(), payload)).await.map(Json)
}

fn resolve_driver(state: &AppState, code: &str, request_id: &str) -> Result<Arc<dyn LanguageDriver>, ApiError> {
    state.registry.get(code).ok_or_else(|| ApiError::bad_request(request_id.to_string(), "Unsupported language"))
}

async fn acquire_slot<'a>(state: &'a AppState, request_id: &str) -> Result<tokio::sync::SemaphorePermit<'a>, ApiError> {
    state.semaphore.acquire().await.map_err(|_| ApiError::internal(request_id.to_string(), "Concurrency limiter closed"))
}

async fn run_blocking<T, F>(request_id: String, job: F) -> Result<T, ApiError>
where
    T: Send + 'static,
    F: FnOnce(String) -> Result<T, String> + Send + 'static,
{
    let err_id = request_id.clone();
    let cloned_id = request_id.clone();
    tokio::task::spawn_blocking(move || job(cloned_id))
        .await
        .map_err(|e| ApiError::internal(err_id.clone(), format!("Join error: {e}")))?
        .map_err(|e| ApiError::internal(err_id, e))
}

fn extract_request_id(headers: &HeaderMap) -> String {
    headers
        .get("x-request-id")
        .and_then(|v| v.to_str().ok())
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| Uuid::new_v4().to_string())
}

fn verify_auth(state: &AppState, headers: &HeaderMap, body: &[u8], request_id: &str) -> Result<(), ApiError> {
    let Some(secret) = &state.secret else {
        return if state.allow_insecure { Ok(()) } else { Err(ApiError::unauthorized(request_id.to_string(), "Server authentication secret is not configured")) };
    };
    let ts = headers.get("x-mcpcbox-timestamp").and_then(|v| v.to_str().ok());
    let sig = headers.get("x-mcpcbox-signature").and_then(|v| v.to_str().ok());
    verify_request_signature(secret, ts, sig, body).map_err(|msg| ApiError::unauthorized(request_id.to_string(), msg))?;
    let replay_key = format!("{}:{}", ts.unwrap_or_default(), sig.unwrap_or_default());
    state.replay_guard.check_and_store(&replay_key, current_unix_secs()).map_err(|msg| ApiError::unauthorized(request_id.to_string(), msg))
}

fn evaluate_blocking(request_id: String, driver: &dyn LanguageDriver, payload: EvaluateRequest) -> Result<EvaluateResponse, String> {
    let started = std::time::Instant::now();
    let work_dir = create_isolated_dir()?;
    let compile = prepare_and_compile(work_dir.path(), driver, &payload.source_code)?;
    if !compile.success {
        return Ok(EvaluateResponse { request_id, compiled: false, compile_output: compile.message, compile_time_ms: compile.compile_time_ms, total_time_ms: started.elapsed().as_millis() as u64, results: vec![] });
    }
    let checker_bin = compile_optional_checker(work_dir.path(), payload.checker_code.as_deref())?;
    let results = run_case_suite(&driver.run_spec(work_dir.path(), payload.memory_limit_kb), checker_bin.as_deref(), &payload);
    Ok(EvaluateResponse { request_id, compiled: true, compile_output: None, compile_time_ms: compile.compile_time_ms, total_time_ms: started.elapsed().as_millis() as u64, results })
}

fn compile_optional_checker(work_dir: &Path, code: Option<&str>) -> Result<Option<std::path::PathBuf>, String> {
    code.filter(|c| !c.trim().is_empty())
        .map(|src| compile_checker(work_dir, src))
        .transpose()
}

fn run_case_suite(
    spec: &crate::languages::RunCommandSpec,
    checker_bin: Option<&std::path::Path>,
    payload: &EvaluateRequest,
) -> Vec<TestCaseResult> {
    let mut results = Vec::with_capacity(payload.test_cases.len());
    for tc in &payload.test_cases {
        let res = execute_test_case(spec, checker_bin, &tc.stdin, &tc.expected_output, payload.time_limit_ms, payload.memory_limit_kb);
        let failed = res.verdict != Verdict::Accepted;
        results.push(res);
        if payload.stop_on_first_failure && failed {
            break;
        }
    }
    results
}

fn run_sample_blocking(request_id: String, driver: &dyn LanguageDriver, payload: RunRequest) -> Result<RunResponse, String> {
    let work_dir = create_isolated_dir()?;
    let compile = prepare_and_compile(work_dir.path(), driver, &payload.source_code)?;
    if !compile.success {
        return Ok(RunResponse { request_id, compiled: false, compile_output: compile.message, compile_time_ms: compile.compile_time_ms, verdict: Verdict::CompilationError, stdout: String::new(), time_ms: Some(0), memory_kb: Some(0) });
    }
    let out = execute_custom_run(&driver.run_spec(work_dir.path(), payload.memory_limit_kb), &payload.stdin, payload.time_limit_ms, payload.memory_limit_kb);
    Ok(RunResponse { request_id, compiled: true, compile_output: None, compile_time_ms: compile.compile_time_ms, verdict: out.verdict, stdout: out.stdout, time_ms: out.time_ms, memory_kb: out.memory_kb })
}

fn create_isolated_dir() -> Result<TempDir, String> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    TempDir::new_in(base).map_err(|e| format!("TempDir error: {e}"))
}
