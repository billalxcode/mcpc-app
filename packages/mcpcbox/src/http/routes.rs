use std::sync::Arc;

use axum::{
    extract::DefaultBodyLimit,
    routing::{get, post},
    Router,
};
use tokio::sync::Semaphore;

use crate::languages::registry::LanguageRegistry;
use crate::security::hmac::ReplayGuard;

use super::handlers::{evaluate, health, run_sample};

const MAX_BODY_BYTES: usize = 2 * 1024 * 1024;

#[derive(Clone)]
pub struct AppState {
    pub secret: Option<String>,
    pub allow_insecure: bool,
    pub replay_guard: Arc<ReplayGuard>,
    pub registry: LanguageRegistry,
    pub semaphore: Arc<Semaphore>,
}

pub fn build_router(state: AppState) -> Router {
    Router::new()
        .route("/v1/health", get(health))
        .route("/v1/evaluate", post(evaluate))
        .route("/v1/run", post(run_sample))
        .layer(DefaultBodyLimit::max(MAX_BODY_BYTES))
        .with_state(state)
}
