use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

use hmac::{Hmac, Mac};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

const MAX_REPLAY_SKEW_SECS: i64 = 60;
const REPLAY_TTL_SECS: i64 = 120;
const MAX_REPLAY_ENTRIES: usize = 4096;

pub struct ReplayGuard {
    seen: Mutex<HashMap<String, i64>>,
}

impl ReplayGuard {
    pub fn new() -> Self {
        Self { seen: Mutex::new(HashMap::new()) }
    }

    pub fn check_and_store(&self, key: &str, now_secs: i64) -> Result<(), &'static str> {
        let mut map = self.seen.lock().map_err(|_| "Replay guard lock poisoned")?;
        prune_expired(&mut map, now_secs);
        if map.contains_key(key) {
            return Err("Replayed request signature");
        }
        map.insert(key.to_string(), now_secs);
        Ok(())
    }
}

fn prune_expired(map: &mut HashMap<String, i64>, now_secs: i64) {
    map.retain(|_, ts| now_secs - *ts <= REPLAY_TTL_SECS);
    if map.len() > MAX_REPLAY_ENTRIES {
        map.clear();
    }
}

pub fn verify_request_signature(
    secret: &str,
    timestamp_header: Option<&str>,
    signature_header: Option<&str>,
    body: &[u8],
) -> Result<(), &'static str> {
    let ts_str = timestamp_header.ok_or("Missing X-Mcpcbox-Timestamp header")?;
    let sig_hex = signature_header.ok_or("Missing X-Mcpcbox-Signature header")?;
    let ts: i64 = ts_str.parse().map_err(|_| "Invalid timestamp format")?;
    if !is_timestamp_fresh(ts) {
        return Err("Request timestamp expired");
    }
    let expected = compute_signature_hex(secret, ts_str, body)?;
    if !constant_time_eq(expected.as_bytes(), sig_hex.as_bytes()) {
        return Err("Invalid HMAC signature");
    }
    Ok(())
}

pub fn current_unix_secs() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

pub fn compute_signature_hex(secret: &str, timestamp: &str, body: &[u8]) -> Result<String, &'static str> {
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).map_err(|_| "Invalid secret")?;
    mac.update(timestamp.as_bytes());
    mac.update(b".");
    mac.update(body);
    Ok(hex::encode(mac.finalize().into_bytes()))
}

fn is_timestamp_fresh(ts: i64) -> bool {
    (current_unix_secs() - ts).abs() <= MAX_REPLAY_SKEW_SECS
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let diff = a.iter().zip(b.iter()).fold(0u8, |acc, (x, y)| acc | (x ^ y));
    diff == 0
}
