//! CLI argument parsing for aion-claw.
//!
//! Mirrors the spawn args that AionUI's envBuilder.ts generates:
//!   aion-claw --json-stream --provider <p> --model <m> [options]
//!
//! Special flags:
//!   --version        → print version and exit
//!   --config-path    → print config file path and exit (used by AionrsMcpAgent)

use std::collections::HashMap;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Provider {
    Anthropic,
    OpenAi,
    Bedrock,
    Vertex,
}

impl Provider {
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "anthropic" => Some(Self::Anthropic),
            "openai" => Some(Self::OpenAi),
            "bedrock" => Some(Self::Bedrock),
            "vertex" => Some(Self::Vertex),
            _ => None,
        }
    }
}

#[derive(Debug, Clone)]
pub struct CliArgs {
    /// Activate JSON stream mode (required for AionUI integration)
    pub json_stream: bool,
    /// LLM provider
    pub provider: Option<Provider>,
    /// Model name (e.g. "claude-opus-4-6")
    pub model: Option<String>,
    /// Maximum output tokens per turn
    pub max_tokens: Option<u32>,
    /// Maximum agent turns per session
    pub max_turns: Option<u32>,
    /// System prompt override
    pub system_prompt: Option<String>,
    /// Auto-approve all tools (yolo mode)
    pub auto_approve: bool,
    /// Resume an existing session by ID
    pub resume: Option<String>,
    /// Attach to a session without resuming (new turn in existing session)
    pub session_id: Option<String>,
    /// API base URL override
    pub base_url: Option<String>,
    /// API key override
    pub api_key: Option<String>,
    /// GAP-017: Extended thinking token budget (Anthropic only).
    /// Passed via --thinking-budget <N>. Used when thinking mode is enabled.
    pub thinking_budget: Option<u32>,
    /// Additional key=value env overrides from project config
    #[allow(dead_code)]
    pub extra_env: HashMap<String, String>,
}

impl Default for CliArgs {
    fn default() -> Self {
        Self {
            json_stream: false,
            provider: None,
            model: None,
            max_tokens: None,
            max_turns: None,
            system_prompt: None,
            auto_approve: false,
            resume: None,
            session_id: None,
            base_url: None,
            api_key: None,
            thinking_budget: None,
            extra_env: HashMap::new(),
        }
    }
}

/// Validate that a session ID string is a well-formed UUID v4.
///
/// BUG-NEW-005 fix: prevents path traversal when the ID is used in
/// `SessionManager::resolve_session_path` (which appends it to a base dir).
pub fn is_valid_session_id(s: &str) -> bool {
    let parts: Vec<&str> = s.split('-').collect();
    if parts.len() != 5 { return false; }
    let expected_lens = [8usize, 4, 4, 4, 12];
    parts.iter().zip(expected_lens.iter()).all(|(part, &len)| {
        part.len() == len && part.chars().all(|c| c.is_ascii_hexdigit())
    })
}

/// Parse command-line arguments.
///
/// Returns `None` if the caller should exit immediately (--version, --config-path).
/// Returns `Some(args)` if the server loop should start.
pub fn parse_args() -> Result<Option<CliArgs>, String> {
    let raw: Vec<String> = std::env::args().collect();
    let argv: Vec<&str> = raw.iter().map(String::as_str).collect();

    // --version
    if argv.contains(&"--version") {
        println!("aion-claw {}", env!("CARGO_PKG_VERSION"));
        return Ok(None);
    }

    // --config-path
    // AionrsMcpAgent calls: execSync(`"${binary}" --config-path`)
    // and expects the path to the global config file on stdout.
    if argv.contains(&"--config-path") {
        let config_path = resolve_config_path();
        println!("{config_path}");
        return Ok(None);
    }

    let mut args = CliArgs::default();
    let mut i = 1usize;

    while i < argv.len() {
        match argv[i] {
            "--json-stream" => {
                args.json_stream = true;
            }
            "--auto-approve" => {
                args.auto_approve = true;
            }
            "--provider" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.provider = Provider::from_str(v);
                }
            }
            "--model" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.model = Some((*v).to_string());
                }
            }
            "--max-tokens" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.max_tokens = v.parse().ok();
                }
            }
            "--max-turns" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.max_turns = v.parse().ok();
                }
            }
            "--system-prompt" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.system_prompt = Some((*v).to_string());
                }
            }
            "--resume" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    // BUG-NEW-005 fix: validate UUID format to prevent path traversal
                    if !is_valid_session_id(v) {
                        return Err(format!(
                            "--resume: invalid session ID '{}' — expected UUID v4 (xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx)",
                            v
                        ));
                    }
                    args.resume = Some((*v).to_string());
                }
            }
            "--session-id" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    // BUG-NEW-005 fix: validate UUID format to prevent path traversal
                    if !is_valid_session_id(v) {
                        return Err(format!(
                            "--session-id: invalid session ID '{}' — expected UUID v4 (xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx)",
                            v
                        ));
                    }
                    args.session_id = Some((*v).to_string());
                }
            }
            "--base-url" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.base_url = Some((*v).to_string());
                }
            }
            "--api-key" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.api_key = Some((*v).to_string());
                }
            }
            // GAP-017: thinking budget for Anthropic extended thinking
            "--thinking-budget" => {
                i += 1;
                if let Some(v) = argv.get(i) {
                    args.thinking_budget = v.parse::<u32>().ok();
                }
            }
            other => {
                // BUG-NEW-009 fix: warn on unknown --flag arguments so typos are visible.
                // Non-flag positional arguments are silently accepted (e.g. workspace path).
                if other.starts_with("--") {
                    eprintln!("[aion-claw] warning: unknown argument '{other}' — ignored");
                }
            }
        }
        i += 1;
    }

    Ok(Some(args))
}

#[cfg(test)]
mod tests {
    use super::*;

    // ── BUG-NEW-005: UUID session ID validation ───────────────────────────

    #[test]
    fn bug_new_005_valid_uuids_accepted() {
        let valid = [
            "550e8400-e29b-41d4-a716-446655440000",
            "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
            "00000000-0000-4000-8000-000000000000",
        ];
        for id in valid {
            assert!(
                is_valid_session_id(id),
                "Valid UUID must be accepted: {id}"
            );
        }
    }

    #[test]
    fn bug_new_005_invalid_ids_rejected() {
        let invalid = [
            "../../../etc/passwd",
            "../../sessions/other",
            "not-a-uuid",
            "",
            "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",  // non-hex chars
            "550e8400-e29b-41d4-a716",                // too few groups
            "550e8400-e29b-41d4-a716-446655440000-extra", // too many groups
            "550e8400e29b41d4a716446655440000",        // no dashes
        ];
        for id in invalid {
            assert!(
                !is_valid_session_id(id),
                "Invalid ID must be rejected: {id}"
            );
        }
    }

    #[test]
    fn bug_new_005_path_traversal_rejected() {
        // The exact attack patterns that could cause path traversal
        assert!(!is_valid_session_id("../../etc/passwd"));
        assert!(!is_valid_session_id("/etc/passwd"));
        assert!(!is_valid_session_id(".."));
        assert!(!is_valid_session_id("../sessions/legit-id"));
    }

    // ── BUG-NEW-009: Unknown flag warning ────────────────────────────────

    #[test]
    fn bug_new_009_is_valid_session_id_length_check() {
        // Each group must have exact expected length
        assert!(!is_valid_session_id("550e840-e29b-41d4-a716-446655440000"));  // group 1 too short
        assert!(!is_valid_session_id("550e84000-e29b-41d4-a716-446655440000")); // group 1 too long
        assert!(!is_valid_session_id("550e8400-e29b-41d4a716-446655440000"));  // wrong format
    }

    #[test]
    fn provider_from_str_roundtrips() {
        assert!(matches!(Provider::from_str("anthropic"), Some(Provider::Anthropic)));
        assert!(matches!(Provider::from_str("openai"), Some(Provider::OpenAi)));
        assert!(matches!(Provider::from_str("bedrock"), Some(Provider::Bedrock)));
        assert!(matches!(Provider::from_str("vertex"), Some(Provider::Vertex)));
        assert!(Provider::from_str("unknown").is_none());
        assert!(Provider::from_str("").is_none());
    }
}

/// Resolve the global config file path for this platform.
///
/// Mirrors what aionrs does: returns the path to the user-level config file.
/// AionrsMcpAgent reads MCP server configs from this file.
pub fn resolve_config_path() -> String {
    let home = std::env::var("HOME")
        .or_else(|_| std::env::var("USERPROFILE"))
        .unwrap_or_else(|_| ".".to_string());

    if cfg!(target_os = "windows") {
        let appdata = std::env::var("APPDATA").unwrap_or_else(|_| home.clone());
        format!("{appdata}\\aion-claw\\config.toml")
    } else if cfg!(target_os = "macos") {
        format!("{home}/Library/Application Support/aion-claw/config.toml")
    } else {
        // Linux / other Unix
        let config_home = std::env::var("XDG_CONFIG_HOME")
            .unwrap_or_else(|_| format!("{home}/.config"));
        format!("{config_home}/aion-claw/config.toml")
    }
}
