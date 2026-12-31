use crate::domain::models::{EvaluateRequest, RunRequest};
use crate::languages::registry::LanguageRegistry;

const MAX_SOURCE_BYTES: usize = 256 * 1024;
const MAX_RUN_STDIN_BYTES: usize = 1024 * 1024;
const MAX_TEST_CASES: usize = 100;

pub fn validate_evaluate_request(req: &EvaluateRequest, registry: &LanguageRegistry) -> Result<(), String> {
    if registry.get(&req.language).is_none() {
        return Err(format!("Unsupported language: {}", req.language));
    }
    validate_source_blob(&req.source_code, "Source code")?;
    if let Some(checker) = req.checker_code.as_deref().filter(|c| !c.trim().is_empty()) {
        validate_source_blob(checker, "Checker code")?;
    }
    validate_time_and_memory(req.time_limit_ms, req.memory_limit_kb)?;
    if req.test_cases.is_empty() || req.test_cases.len() > MAX_TEST_CASES {
        return Err("test_cases must contain between 1 and 100 items.".into());
    }
    Ok(())
}

pub fn validate_run_request(req: &RunRequest, registry: &LanguageRegistry) -> Result<(), String> {
    if registry.get(&req.language).is_none() {
        return Err(format!("Unsupported language: {}", req.language));
    }
    validate_source_blob(&req.source_code, "Source code")?;
    if req.stdin.len() > MAX_RUN_STDIN_BYTES {
        return Err("stdin exceeds 1 MB limit.".into());
    }
    validate_time_and_memory(req.time_limit_ms, req.memory_limit_kb)
}

fn validate_source_blob(code: &str, label: &str) -> Result<(), String> {
    if code.is_empty() || code.len() > MAX_SOURCE_BYTES {
        return Err(format!("{label} size must be between 1 byte and 256 KB."));
    }
    if code.contains('\0') {
        return Err(format!("{label} contains invalid NUL bytes."));
    }
    Ok(())
}

fn validate_time_and_memory(time_limit_ms: u64, memory_limit_kb: u64) -> Result<(), String> {
    if !(50..=10_000).contains(&time_limit_ms) {
        return Err("time_limit_ms must be between 50 and 10000.".into());
    }
    if !(16_384..=1_048_576).contains(&memory_limit_kb) {
        return Err("memory_limit_kb must be between 16384 and 1048576.".into());
    }
    Ok(())
}
