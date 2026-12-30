use std::time::{SystemTime, UNIX_EPOCH};

use hmac::{Hmac, Mac};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

const MAX_REPLAY_SKEW_SECS: i64 = 60;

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

pub fn compute_signature_hex(secret: &str, timestamp: &str, body: &[u8]) -> Result<String, &'static str> {
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).map_err(|_| "Invalid secret")?;
    mac.update(timestamp.as_bytes());
    mac.update(b".");
    mac.update(body);
    Ok(hex::encode(mac.finalize().into_bytes()))
}

fn is_timestamp_fresh(ts: i64) -> bool {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0);
    (now - ts).abs() <= MAX_REPLAY_SKEW_SECS
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let diff = a.iter().zip(b.iter()).fold(0u8, |acc, (x, y)| acc | (x ^ y));
    diff == 0
}
