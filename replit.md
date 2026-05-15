# aion-claw

Agente de IA em Rust que atua como bridge entre uma UI e modelos LLM (Anthropic/OpenAI), com suporte a MCP, LSP, sub-agentes, plan mode e execução paralela de ferramentas.

## Run & Operate

### aion-claw (programa principal)
- `cd aion-claw && cargo build -p aion-claw-bin` — compilar o binário (debug)
- `cd aion-claw && cargo build -p aion-claw-bin --release` — compilar otimizado
- `cd aion-claw && cargo test -p aion-claw-bin` — rodar testes (77 PASS esperados)
- `cd aion-claw && cargo check -p aion-claw-bin` — checar compilação sem buildar
- Workflow `aion-claw` — roda `cargo run -p aion-claw-bin` (não inicia automaticamente)

### Node.js / TypeScript (infra do workspace)
- `pnpm --filter @workspace/api-server run dev` — API server auxiliar (porta 5000)
- `pnpm run typecheck` — typecheck completo de todos os pacotes TS
- `pnpm --filter @workspace/api-spec run codegen` — regenerar hooks React Query e schemas Zod

## Stack

### Rust (aion-claw)
- Rust 1.88 stable + Cargo workspace
- Tokio (async runtime), Serde/serde_json, Anyhow, UUID v4, Chrono
- Linker: clang + mold (hardcoded via `aion-claw/.cargo/config.toml`)
- Crates principais: `aion-claw-bin`, `runtime`, `api`, `plugins`, `commands`, `tools`, `telemetry`

### Node.js / TypeScript (infra)
- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 | DB: PostgreSQL + Drizzle ORM
- Validação: Zod v4 + drizzle-zod | Codegen: Orval (OpenAPI)

## Where things live

- `aion-claw/` — projeto Rust principal (programa do usuário)
  - `aion-claw/crates/aion-claw-bin/src/` — código fonte do binário
    - `bridge.rs` — núcleo: loop de agente, tools, permissões, compactação
    - `protocol.rs` — tipos de protocolo JSON (events/commands)
    - `mcp_client.rs` — cliente MCP (stdio + HTTP/SSE/Streamable)
    - `server.rs` — loop de comandos via stdin
    - `worker_manager.rs` — gerencia sub-agentes filhos
    - `session_manager.rs` — gerencia sessões persistidas
  - `aion-claw/brain/crates/` — crates de suporte (runtime, api, plugins…)
  - `aion-claw/AUDIT.md` — registro de bugs corrigidos (Fases 1–4)
  - `aion-claw/PLANO_IMPLEMENTACAO.md` — plano detalhado de implementação
- `artifacts/api-server/` — Express server Node.js auxiliar
- `lib/` — bibliotecas TypeScript compartilhadas (api-client, api-zod, db)

## Architecture decisions

- Protocolo JSON-lines via stdin/stdout: cada mensagem é uma linha JSON (commands chegam, events saem)
- `bridge.rs` é o núcleo — contém o loop de agente, dispatcher de tools, permission enforcer, compactação de contexto e integração LSP
- MCP unificado: `McpSession` enum suporta `Stdio` e `Http` com interface polimórfica idêntica via `call_tool()`, `list_prompts()`, `get_prompt()`
- Sessões salvas atomicamente (write-to-tmp + `fs::rename`) para evitar corrupção em crash
- Linker `mold` via Nix store path fixo — garantido existir no ambiente Replit (verificado)

## Product

aion-claw é um binário que expõe um agente LLM via protocolo JSON-lines. Recebe comandos (`Message`, `ApprovePlan`, `SetMode`, `AddMcpServer`…) e emite eventos (`TextDelta`, `StreamEnd`, `ToolCall`, `PlanReady`…). Suporta:
- Modelos: Anthropic Claude, OpenAI-compat, AWS Bedrock
- Tools: file ops, bash, grep, LSP diagnostics, sub-agentes
- MCP: stdio + HTTP/SSE/Streamable HTTP com OAuth PKCE
- Modos: `default`, `auto_edit`, `yolo`, `plan`

## User preferences

- O programa principal é o aion-claw (Rust), não o servidor Node.js
- Rust stable (1.88) instalado no ambiente via módulo `rust-stable`
- Build artifacts em `aion-claw/target/` estão no `.gitignore`

## Gotchas

- **Não rodar `pnpm dev` na raiz** — não há script dev na raiz do workspace
- **Linker mold**: configurado em `aion-claw/.cargo/config.toml` com caminho Nix fixo — funciona neste ambiente, mas pode quebrar em outras máquinas
- **`brain/crates/rusty-claude-cli`** não está nos `members` do `Cargo.toml` raiz — tem seu próprio workspace interno
- Testes MCP stdio/stdio_bridge falham por precisar de processo externo — comportamento esperado (19 falhas de baseline)
- Smoke test esperado: `{"type":"ready",...}` seguido de `{"type":"pong"}` em resposta a `{"type":"ping"}`

## Pointers

- `aion-claw/AUDIT.md` — registro completo de todos os bugs corrigidos (Fases 1–6)
- `aion-claw/PLANO_IMPLEMENTACAO.md` — sessões de trabalho e decisões de design
- `aion-claw/crates/aion-claw-bin/src/bridge.rs` — arquivo mais importante do projeto
