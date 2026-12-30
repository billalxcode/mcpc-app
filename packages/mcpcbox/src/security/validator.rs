use crate::domain::models::EvaluateRequest;
use crate::languages::registry::LanguageRegistry;

const MAX_SOURCE_BYTES: usize = 256 * 1024;
const MAX_TEST_CASES: usize = 100;

pub fn validate_evaluate_request(
    req: &EvaluateRequest,
    registry: &LanguageRegistry,
) -> Result<(), String> {
    if registry.get(&req.language).is_none() {
        return Err(format!("Unsupported language: {}", req.language));
    }
    if req.source_code.is_empty() || req.source_code.len() > MAX_SOURCE_BYTES {
        return Err("Source code size must be between 1 byte and 256 KB.".into());
    }
    if req.source_code.contains('\0') {
        return Err("Source code contains invalid NUL bytes.".into());
    }
    validate_bounds(req)
}

fn validate_bounds(req: &EvaluateRequest) -> Result<(), String> {
    if req.time_limit_ms < 50 || req.time_limit_ms > 10_000 {
        return Err("time_limit_ms must be between 50 and 10000.".into());
    }
    if req.memory_limit_kb < 16_384 || req.memory_limit_kb > 1_048_576 {
        return Err("memory_limit_kb must be between 16384 and 1048576.".into());
    }
    if req.test_cases.is_empty() || req.test_cases.len() > MAX_TEST_CASES {
        return Err("test_cases must contain between 1 and 100 items.".into());
    }
    Ok(())
}
