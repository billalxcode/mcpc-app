use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct EvaluateRequest {
    pub language: String,
    pub source_code: String,
    #[serde(default)]
    pub checker_code: Option<String>,
    pub time_limit_ms: u64,
    pub memory_limit_kb: u64,
    #[serde(default)]
    pub stop_on_first_failure: bool,
    pub test_cases: Vec<TestCaseInput>,
}

#[derive(Debug, Deserialize)]
pub struct RunRequest {
    pub language: String,
    pub source_code: String,
    #[serde(default)]
    pub stdin: String,
    pub time_limit_ms: u64,
    pub memory_limit_kb: u64,
}

#[derive(Debug, Deserialize)]
pub struct TestCaseInput {
    pub stdin: String,
    pub expected_output: String,
}

#[derive(Debug, Serialize)]
pub struct EvaluateResponse {
    pub request_id: String,
    pub compiled: bool,
    pub compile_output: Option<String>,
    pub compile_time_ms: Option<u64>,
    pub total_time_ms: u64,
    pub results: Vec<TestCaseResult>,
}

#[derive(Debug, Serialize)]
pub struct RunResponse {
    pub request_id: String,
    pub compiled: bool,
    pub compile_output: Option<String>,
    pub compile_time_ms: Option<u64>,
    pub verdict: Verdict,
    pub stdout: String,
    pub time_ms: Option<u64>,
    pub memory_kb: Option<u64>,
}

#[derive(Debug, Clone, Copy, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
#[allow(dead_code)]
pub enum Verdict {
    Accepted,
    WrongAnswer,
    TimeLimitExceeded,
    MemoryLimitExceeded,
    OutputLimitExceeded,
    RuntimeError,
    CompilationError,
    SystemError,
}

#[derive(Debug, Serialize)]
pub struct TestCaseResult {
    pub verdict: Verdict,
    pub time_ms: Option<u64>,
    pub cpu_time_ms: Option<u64>,
    pub wall_time_ms: Option<u64>,
    pub memory_kb: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub score_ratio: Option<f64>,
}
