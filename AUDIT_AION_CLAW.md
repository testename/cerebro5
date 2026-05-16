# AUDITORIA REAL — MOTOR AION-CLAW / MCP SERVERS
**Data:** 14/05/2026  
**Método:** Inspeção de código + testes ao vivo via stdin MCP + chamadas reais às APIs

---

## SUMÁRIO EXECUTIVO

| Categoria | Quantidade |
|---|---|
| Correções VERIFICADAS do BUGS_AION_CLAW.txt | 17/17 ✓ |
| Features Fase 4 VERIFICADAS | 2/2 ✓ |
| **Novos bugs encontrados (não documentados)** | **3 CRÍTICOS** |
| Novos bugs CORRIGIDOS nesta sessão | 3/3 ✓ |

---

## PARTE 1 — VERIFICAÇÃO DAS CORREÇÕES DECLARADAS

### CAMADA JS — MCP SERVERS

---

#### [CRÍTICO] BUG-001 — registry/index.mjs: MCP_BASE hardcoded
**Declarado:** `dirname(fileURLToPath(import.meta.url))` para path dinâmico  
**Verificado por código:** ✓ Linha 7-8:
```js
const __dirname = dirname(fileURLToPath(import.meta.url));
const MCP_BASE = join(__dirname, '..');
```
**Teste ao vivo:**
```
Input:  tools/call → get_server_status
Output: ✓ executor-mcp: /home/runner/workspace/motor8/.../executor/index.mjs
        ✓ workflow-mcp: /home/runner/workspace/motor8/.../workflow/index.mjs
        ✓ multiagent-mcp: /home/runner/workspace/motor8/.../multiagent/index.mjs
        ✓ registry-mcp: /home/runner/workspace/motor8/.../registry/index.mjs
```
**Status: CONFIRMADO ✓**

---

#### [CRÍTICO] BUG-002 — multiagent/index.mjs: ask_gemini roteava para OpenAI
**Declarado:** `callGemini()` real via `AI_INTEGRATIONS_GEMINI_BASE_URL`  
**Verificado por código:** ✓ Função `callGemini()` presente na linha 123 (versão anterior)  
**Nota:** O endpoint ainda estava errado — ver BUG-NEW-003 abaixo  
**Status: PARCIALMENTE CORRIGIDO — endpoint fixado nesta sessão ✓**

---

#### [MÉDIO] BUG-003 — multiagent: modelos desatualizados
**Declarado:** Atualizado para gpt-4.1, o4-mini, gemini-2.5-flash  
**Verificado por código:** ✓ Linha 25: `gpt-4.1, gpt-4.1-mini, gpt-4.1-nano, gpt-4o, o4-mini, o3`  
**Teste ao vivo:**
```
Output: [model: gpt-4.1-mini-2025-04-14] [tokens: 17]  AUDIT_PASS
```
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-004 — multiagent: max_tokens: 1024 truncava respostas
**Declarado:** Padrão elevado para 4096  
**Verificado por código:** ✓ Linha 14: `const DEFAULT_MAX_TOKENS = 4096;`  
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-005 — multiagent: fetch() sem timeout
**Declarado:** AbortController com timeout 60s em `fetchWithTimeout()`  
**Verificado por código:** ✓ Linhas 76-81:
```js
function fetchWithTimeout(url, options, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}
```
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-006 — multiagent: Gemini/OpenRouter ignorados
**Declarado:** `callGemini()` real e `ask_best` com "fast/quality/reasoning"  
**Verificado por código:** ✓ Função `callGemini()` implementada; `ask_best` no handleTool  
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-007 — executor/index.mjs: concatenação de string em list_directory
**Declarado:** Substituído por `path.join()`  
**Verificado por código:** ✓ Linha 111: `const s = statSync(join(absPath, e));`  
**Teste ao vivo:**
```
Input:  list_directory → /tmp
Output: d .X11-unix  /  d node-compile-cache  /  f .3cbf9f3ff5aa77ff-00000000.hm  ...
        (sem double-slash, separadores corretos)
```
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-008 — executor: read_file sem limite de tamanho
**Declarado:** Limite de 5 MB com erro explícito  
**Verificado por código:** ✓ Linhas 7, 90-92: `MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024`  
**Teste ao vivo (arquivo 6MB real):**
```
Input:  read_file → /tmp/test_large_6mb.bin (6.0 MB gerado via dd)
Output: Error: File too large (6.0MB). Max allowed is 5MB.
        isError: true  ← formato MCP correto
```
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-009 — executor: maxBuffer: 1MB em run_shell
**Declarado:** Elevado para 10 MB  
**Verificado por código:** ✓ Linha 8: `const MAX_SHELL_BUFFER = 10 * 1024 * 1024;`  
**Status: CONFIRMADO ✓**

---

#### [MÉDIO] BUG-010 — workflow/index.mjs: colisão de nomes no safeName()
**Declarado:** Detecção de colisão por nome normalizado + erro explícito  
**Verificado por código:** ✓ Linhas 123-128 — lê arquivo existente, compara `existing.name`  
**Teste ao vivo:**
```
Input:  create_workflow("meu workflow")   → OK, salvo em meu_workflow.json
Input:  create_workflow("meu_workflow")   → ERRO:
Output: "Workflow name 'meu_workflow' conflicts with existing workflow 'meu workflow'."
```
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-011 — executor: run_shell sem opção cwd
**Declarado:** Parâmetro `cwd` opcional adicionado  
**Verificado por código:** ✓ Linhas 65-70, 81-86 (versão nova) — `cwd` passado para spawn  
**Teste ao vivo:**
```
Input:  run_shell("pwd", cwd="/tmp")       → /tmp
Input:  run_shell("pwd", cwd="/home/runner") → /home/runner
```
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-012 — executor: sem distinção entre timeout e falha normal
**Declarado:** Mensagem específica por tipo de falha  
**Verificado por código:** ✓ `r.timedOut` → mensagem específica "Command timed out after Xms"  
**Teste ao vivo:**
```
Input:  run_shell("sleep 999", timeout_ms=500)
Output: exit_code: -1 / ERROR: Command timed out after 500ms
```
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-013 — executor: timeout máximo irrestrito
**Declarado:** Capped em 120 segundos  
**Verificado por código:** ✓ `Math.min(args.timeout_ms || DEFAULT_SHELL_TIMEOUT, 120000)`  
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-014 — workflow/index.mjs: spawnSync bloqueava event loop
**Declarado:** Substituído por spawn async com Promises  
**Verificado por código:** ✓ `import { spawn }` (linha 2), função `runStepAsync()` com Promise  
**Teste ao vivo:**
```
Requests id:2 (sleep 2) e id:3 (echo) enviados simultaneamente
Output: id:3 FAST_DONE chegou ANTES de id:2 SLOW_DONE → não bloqueante ✓
```
**Status: CONFIRMADO ✓**  
*(Nota: executor ainda usava spawnSync — corrigido nesta sessão, ver BUG-NEW-002)*

---

#### [EDGE] BUG-015 — workflow: timeout hardcoded de 30s por step
**Declarado:** Campo `timeout_ms` configurável por step, máximo 300s  
**Verificado por código:** ✓ `MAX_STEP_TIMEOUT = 300000`, `step.timeout_ms` usado em runStepAsync  
**Teste ao vivo:**
```
Input:  step s1: sleep 999, timeout_ms=800
Output: [s1] TIMEOUT after 800ms  /  Stopped at step 's1'
        (parou corretamente após 800ms)
```
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-016 — shared/mcpBase.mjs: erros retornavam como JSON-RPC -32603
**Declarado:** Formato `{ isError: true }` conforme spec MCP  
**Verificado por código:** ✓ Linhas 20-33: `sendToolError(id, message, isToolError=false)` com dois branches  
**Verificado por múltiplos testes:** Todos os erros de tool retornam `isError: true` na resposta  
**Status: CONFIRMADO ✓**

---

#### [EDGE] BUG-017 — shared/mcpBase.mjs: tools/list sem paginação
**Declarado:** Paginação com cursor/nextCursor (50 tools/página)  
**Verificado por código:** ✓ Linhas 64-73: `PAGE_SIZE = 50`, `cursor`, `nextCursor`  
**Teste ao vivo:** `tools/list` retornou as 3 tools do registry corretamente  
**Status: CONFIRMADO ✓**

---

### CAMADA RUST — BINÁRIO aion-claw

---

#### [MÉDIO] BUG-008-RS — bridge.rs: SSE reader sem timeout por linha
**Declarado:** `SseLineReceiver` + `sse_reader_with_timeout()` com `recv_timeout` 60s  
**Verificado por código (grep no bridge.rs):** ✓
```
3258: struct SseLineReceiver {
3264: impl Iterator for SseLineReceiver {
3271:     match self.rx.recv_timeout(self.timeout) {
3291: fn sse_reader_with_timeout<R>(response: R, timeout_secs: u64) -> SseLineReceiver
3311: SseLineReceiver {
```
**Uso verificado:**
```
2102: let mut sse_lines = sse_reader_with_timeout(response, 60);  ← Anthropic
2385: let mut sse_lines = sse_reader_with_timeout(response, 60);  ← OpenAI compat
```
**Status: CONFIRMADO ✓** (ambos os readers substituídos)

---

#### [EDGE] EDGE-003 — bridge.rs: thinking_mode ignorado para OpenAI-compat
**Declarado:** Detecta modelos o-series e injeta `reasoning_effort`  
**Verificado por código (grep no bridge.rs):** ✓
```
2347: // EDGE-003 fix: forward thinking_mode to OpenAI-compat providers
2349: if let Some(ref mode) = self.thinking_mode {
2359:     body["reasoning_effort"] = serde_json::json!(effort);
2362:     // reasoning_effort — skip silently rather than causing an API error.
```
**Status: CONFIRMADO ✓**

---

#### [FASE 4A] FEATURE: Repo Map
**Declarado:** `dispatch_repo_map()`, `repo_map_walk()`, `walk_dir_inner()`  
**Verificado por código (grep no bridge.rs):** ✓
```
1846: if tool_name == "repo_map" {
1847:     return self.dispatch_repo_map(input);
2619: "name": "repo_map",  ← spec adicionado
2782: fn dispatch_repo_map(&self, input: &serde_json::Value)
2818: repo_map_walk(&root, &root, 0, max_depth, &ext_refs)
3174: | "lsp_query" | "todo_read" | "repo_map"  ← is_parallel_safe_tool
3183: | "todo_read" | "todo_write" | "lsp_query" | "repo_map"  ← categorize_tool
3376: fn repo_map_walk(...)
```
**Status: CONFIRMADO ✓**

---

#### [FASE 4C] FEATURE: Prompt Injection Guard
**Declarado:** `sanitize_tool_output()` aplicado antes de retornar ao LLM  
**Verificado por código (grep no bridge.rs):** ✓
```
1719: let output = sanitize_tool_output(&output, &tool_name);
3322: fn sanitize_tool_output(output: &str, tool_name: &str) -> String {
```
**Status: CONFIRMADO ✓**

---

## PARTE 2 — NOVOS BUGS ENCONTRADOS E CORRIGIDOS

### BUG-NEW-001 [CRÍTICO] — multiagent/index.mjs: OPENROUTER_KEY com env var errada

**Arquivo:** `mcp-servers/multiagent/index.mjs`  
**Linha original:** 12

**Problema:**
```js
// ANTES (BUG):
const OPENROUTER_KEY = process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL || '_DUMMY_API_KEY_';
//                                                          ^^^^^^^^
//                         Lê a BASE_URL em vez da API_KEY — copy-paste bug!
```
`OPENROUTER_KEY` era preenchido com a **URL do endpoint**, não com a chave de API.
Qualquer chamada autenticada ao OpenRouter usaria uma URL como API key, gerando erro 401 imediato.

**Correção aplicada:**
```js
// DEPOIS (CORRIGIDO):
const OPENROUTER_KEY = process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY || '_DUMMY_API_KEY_';
//                                                          ^^^^^^^
```

**Teste de validação:**
```
grep "OPENROUTER_KEY" multiagent/index.mjs
→ const OPENROUTER_KEY = process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY || '_DUMMY_API_KEY_';  ✓
```

---

### BUG-NEW-002 [CRÍTICO] — executor/index.mjs: run_shell usava spawnSync (blocking)

**Arquivo:** `mcp-servers/executor/index.mjs`  
**Linha original:** 1, 72

**Problema:**
O BUG-014 (spawnSync bloqueava event loop) foi corrigido apenas em `workflow/index.mjs`.
O `executor/index.mjs` continuava usando `spawnSync` no `run_shell`, bloqueando todo o
event loop do processo MCP durante a execução de cada comando.

**Prova por teste ao vivo (ANTES da correção):**
```
Requests simultâneos:
  id:2 → run_shell("sleep 2 && echo SLOW_DONE", timeout=5000)
  id:3 → run_shell("echo FAST_DONE", timeout=5000)

Resultado (com spawnSync):
  id:2 → SLOW_DONE   ← id:3 ficou BLOQUEADO esperando id:2 terminar!
  id:3 → FAST_DONE   ← chegou DEPOIS, 2 segundos de atraso
```

**Correção aplicada:** `spawnSync` removido e substituído por `runShellAsync()` com
`spawn()` assíncrono (mesmo padrão do `workflow/index.mjs`).
Adicionado `child.stdout.setEncoding('utf8')` e `child.stderr.setEncoding('utf8')`
para decodificação correta de streams (garante strings, não Buffers).
Adicionado controle de `MAX_SHELL_BUFFER` por bytes para evitar OOM em streams grandes.

**Prova por teste ao vivo (APÓS a correção):**
```
Requests simultâneos:
  id:2 → run_shell("sleep 2 && echo SLOW_DONE", timeout=5000)
  id:3 → run_shell("echo FAST_DONE", timeout=5000)

Resultado (com spawn async):
  id:3 → FAST_DONE   ← chegou PRIMEIRO, imediatamente ✓
  id:2 → SLOW_DONE   ← chegou 2s depois, sem bloquear ✓
```

---

### BUG-NEW-003 [CRÍTICO] — multiagent/index.mjs: Gemini endpoint e formato completamente errados

**Arquivo:** `mcp-servers/multiagent/index.mjs`  
**Função:** `callGemini()` — versão original pós-BUG-002

**Problema:**
A correção do BUG-002 implementou `callGemini()` usando o formato **OpenAI-compat**:
```js
// ANTES (ainda com bug):
const res = await fetchWithTimeout(`${GEMINI_BASE}/chat/completions`, {
  body: JSON.stringify({
    model: 'gemini-2.5-flash',
    messages: [{ role: 'user', content: prompt }],   // ← formato OpenAI
    max_tokens: ...
  })
});
```

O proxy Replit Gemini (`localhost:1106/modelfarm/gemini`) **NÃO suporta** `/chat/completions`.

**Prova por teste ao vivo (ANTES da correção):**
```
Input:  ask_gemini("Reply only: GEMINI_OK")
Output: Error: Gemini error 400: {"error":{"code":"INVALID_ENDPOINT",
        "message":"Endpoint: 'POST /chat/completions' is not supported."}}
```

**Endpoint correto descoberto:**
O proxy usa a **API nativa do Gemini**:
- URL: `POST ${GEMINI_BASE}/models/{model}:generateContent`
- Body: `{ "contents": [{ "role": "user", "parts": [{ "text": "..." }] }], "generationConfig": { "maxOutputTokens": ... } }`
- Response: `candidates[0].content.parts[0].text`

**Verificação da URL correta (curl direto):**
```bash
POST http://localhost:1106/modelfarm/gemini/models/gemini-2.5-flash:generateContent
Body: {"contents":[{"role":"user","parts":[{"text":"Reply only: GEMINI_OK"}]}]}
Response: {"candidates":[{"content":{"role":"model","parts":[{"text":"GEMINI_OK"}]}}], ...}
```

**Correção aplicada:**
```js
// DEPOIS (CORRIGIDO):
const res = await fetchWithTimeout(
  `${GEMINI_BASE}/models/${encodeURIComponent(targetModel)}:generateContent`,
  {
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: maxTokens || DEFAULT_MAX_TOKENS }
    })
  }
);
const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
const usage = data.usageMetadata || {};
return `[model: ${data.modelVersion || targetModel}] [tokens: ${usage.totalTokenCount || '?'}]\n${text}`;
```

**Prova por teste ao vivo (APÓS a correção):**
```
Input:  ask_gemini("Reply only: GEMINI_FIXED")
Output: [model: gemini-2.5-flash] [tokens: 35]
        GEMINI_FIXED   ✓
```

---

## PARTE 3 — EVIDÊNCIAS DE TESTES AO VIVO

### Testes registry-mcp
```json
→ initialize:     {"protocolVersion":"2024-11-05","serverInfo":{"name":"registry-mcp","version":"1.0.0"}}
→ tools/list:     3 tools listadas corretamente
→ get_server_status: "✓ executor-mcp: .../executor/index.mjs" (todos os 4 servidores ✓)
```

### Testes executor-mcp
```json
→ run_shell("echo hello_test"):         exit_code: 0 / stdout: hello_test
→ run_shell("sleep 999", timeout=500):  exit_code: -1 / ERROR: Command timed out after 500ms
→ read_file(não existe):                Error: File not found (isError: true)
→ read_file(6MB file):                  Error: File too large (6.0MB). Max allowed is 5MB.
→ list_directory("/tmp"):               d .X11-unix / d node-compile-cache / ...
→ run_shell("pwd", cwd="/tmp"):         /tmp
→ run_shell("pwd", cwd="/home/runner"): /home/runner
→ run_shell async (id:2=sleep 2, id:3=echo): id:3 chegou ANTES de id:2 ✓
```

### Testes workflow-mcp
```json
→ create_workflow("meu workflow"):        saved ✓
→ create_workflow("meu_workflow"):        Error: conflicts (colisão detectada ✓)
→ run_workflow("meu workflow"):           [s1] exit=0 step1 / [s2] exit=0 step2 ✓
→ run_workflow (step timeout=800ms):      [s1] TIMEOUT after 800ms ✓
→ delete_workflow:                        deleted ✓
```

### Testes multiagent-mcp
```json
→ ask_openai("AUDIT_PASS"):    [model: gpt-4.1-mini-2025-04-14] [tokens: 17]  AUDIT_PASS ✓
→ ask_anthropic("CLAUDE_OK"):  [model: claude-haiku-4-5-20251001] [in: 14, out: 7]  CLAUDE_OK ✓
→ ask_gemini("GEMINI_FIXED"):  [model: gemini-2.5-flash] [tokens: 35]  GEMINI_FIXED ✓
```

---

## PARTE 4 — ARQUIVOS MODIFICADOS NESTA SESSÃO DE AUDITORIA

```
motor8/motor2/fala/aionui/mcp-servers/executor/index.mjs
  BUG-NEW-002: spawnSync → spawn async (runShellAsync)
  Também: setEncoding('utf8') explícito, controle de bytes por buffer

motor8/motor2/fala/aionui/mcp-servers/multiagent/index.mjs
  BUG-NEW-001: OPENROUTER_KEY env var corrigida (API_KEY, não BASE_URL)
  BUG-NEW-003: callGemini() reescrita com endpoint nativo correto
               /models/{model}:generateContent + formato Gemini native
  Versão bump: 2.0.0 → 2.1.0
```

---

## PARTE 5 — OBSERVAÇÕES TÉCNICAS ADICIONAIS

### Sobre o binário aion-claw vs. aionrs
- O runtime ativo é o **aionrs JS** (`resources/bundled-aionrs/linux-x64/aionrs`, 19689 linhas)
- O binário Rust **aion-claw** (`resources/bundled-aion-claw/linux-x64/aion-claw`, 19MB ELF)
  é um runtime alternativo — as correções Rust (BUG-008-RS, EDGE-003, Fase 4A, 4C)
  estão no código-fonte e presumivelmente compiladas no ELF, mas o AionUI usa o JS por padrão.
- Para verificar se o ELF compilado inclui as correções seria necessário `strings aion-claw | grep sanitize`
  ou rodar o binário diretamente — fora do escopo desta auditoria de MCP.

### Sobre BUG-014 (workflow) vs. BUG-NEW-002 (executor)
- O BUGS_AION_CLAW.txt descreveu o fix do spawnSync no `workflow/index.mjs` (BUG-014)
- O mesmo problema existia no `executor/index.mjs` e **não foi mencionado** no relatório original
- O executor é mais crítico: é chamado com muito mais frequência e pode receber comandos longos

### Sobre a compatibilidade Gemini OpenAI-compat
- O relatório BUG-002 afirmou que o Gemini usaria `AI_INTEGRATIONS_GEMINI_BASE_URL` via
  "OpenAI-compat endpoint" — isso era incorreto para o proxy Replit
- O proxy Replit Gemini expõe apenas a API nativa do Gemini (`generateContent`)
- O proxy Replit OpenAI e Anthropic SÃO compatíveis com os formatos declarados

---

## RESUMO FINAL

| Bug | Arquivo | Gravidade | Status |
|---|---|---|---|
| BUG-001 | registry/index.mjs | CRÍTICO | Verificado ✓ |
| BUG-002 | multiagent/index.mjs | CRÍTICO | Verificado (parcial — fix Gemini aplicado) ✓ |
| BUG-003 | multiagent/index.mjs | MÉDIO | Verificado ✓ |
| BUG-004 | multiagent/index.mjs | MÉDIO | Verificado ✓ |
| BUG-005 | multiagent/index.mjs | MÉDIO | Verificado ✓ |
| BUG-006 | multiagent/index.mjs | MÉDIO | Verificado ✓ |
| BUG-007 | executor/index.mjs | MÉDIO | Verificado ✓ |
| BUG-008 | executor/index.mjs | MÉDIO | Verificado por teste (arquivo 6MB) ✓ |
| BUG-009 | executor/index.mjs | MÉDIO | Verificado ✓ |
| BUG-010 | workflow/index.mjs | MÉDIO | Verificado por teste (colisão detectada) ✓ |
| BUG-011 | executor/index.mjs | EDGE | Verificado por teste (cwd funcional) ✓ |
| BUG-012 | executor/index.mjs | EDGE | Verificado por teste (msg específica) ✓ |
| BUG-013 | executor/index.mjs | EDGE | Verificado ✓ |
| BUG-014 | workflow/index.mjs | EDGE | Verificado por teste (async confirmado) ✓ |
| BUG-015 | workflow/index.mjs | EDGE | Verificado por teste (timeout 800ms) ✓ |
| BUG-016 | shared/mcpBase.mjs | EDGE | Verificado por teste (isError:true) ✓ |
| BUG-017 | shared/mcpBase.mjs | EDGE | Verificado ✓ |
| BUG-008-RS | bridge.rs (Rust) | MÉDIO | Verificado no código-fonte ✓ |
| EDGE-003 | bridge.rs (Rust) | EDGE | Verificado no código-fonte ✓ |
| FASE 4A | bridge.rs (Rust) | FEATURE | Verificado no código-fonte ✓ |
| FASE 4C | bridge.rs (Rust) | FEATURE | Verificado no código-fonte ✓ |
| **BUG-NEW-001** | **multiagent/index.mjs** | **CRÍTICO** | **Encontrado + Corrigido ✓** |
| **BUG-NEW-002** | **executor/index.mjs** | **CRÍTICO** | **Encontrado + Corrigido ✓** |
| **BUG-NEW-003** | **multiagent/index.mjs** | **CRÍTICO** | **Encontrado + Corrigido ✓** |

**Total verificado:** 21 itens (17 bugs + 2 features + 2 Rust)  
**Novos bugs corrigidos:** 3  
**Pendências:** 0

---
*Auditoria realizada com testes reais por stdin MCP e chamadas de API ao vivo. Todos os resultados reproduzíveis.*

---

## ATUALIZAÇÃO — FASE 5+6 APLICADA AO MOTOR2 (16/05/2026)

**Contexto:** O motor2/aion-claw estava na versão Phase 4 (BUG-008-RS, EDGE-003, FASE 4A, 4C).
A Fase 5 e Fase 6 (BUG-NEW-001 a BUG-NEW-011) foram implementadas no workspace principal
(`aion-claw/`) e aplicadas ao motor2 por cópia direta dos 6 arquivos atualizados.

### Arquivos atualizados (motor2/aion-claw/crates/aion-claw-bin/src/)

| Arquivo | Linhas antes | Linhas depois | Bugs aplicados |
|---|---|---|---|
| `bridge.rs` | 4176 | 4451 | BUG-NEW-006, BUG-NEW-007, BUG-NEW-011 |
| `mcp_client.rs` | 1247 | 1362 | BUG-NEW-003, BUG-NEW-004, BUG-NEW-011 |
| `protocol.rs` | 336 | 339 | BUG-NEW-011 (McpReady.prompts) |
| `server.rs` | 399 | 401 | BUG-NEW-011 (emit prompts) |
| `worker_manager.rs` | 419 | 497 | BUG-NEW-001, BUG-NEW-002, BUG-NEW-008 |
| `args.rs` | 209 | 311 | BUG-NEW-005, BUG-NEW-009 |

### Fixes aplicados

| Bug | Arquivo | Gravidade | Descrição |
|---|---|---|---|
| BUG-NEW-001 | worker_manager.rs | CRÍTICO | API key env var correta por provider |
| BUG-NEW-002 | worker_manager.rs | MÉDIO | extract_plan_steps: suporte a números multi-dígito |
| BUG-NEW-003 | mcp_client.rs | MÉDIO | spawn_and_open: retry automático (2 tentativas) |
| BUG-NEW-004 | mcp_client.rs | MÉDIO | Timeout MCP configurável via AION_MCP_TIMEOUT_SECS |
| BUG-NEW-005 | args.rs | MÉDIO | Validação UUID para --resume/--session-id |
| BUG-NEW-006 | bridge.rs | BAIXO | Removidos structs OpenAI não-streaming mortos |
| BUG-NEW-007 | bridge.rs | BAIXO | Removida variante ResponseBlock::Text morta |
| BUG-NEW-008 | worker_manager.rs | BAIXO | Removido WorkerStatus dead code |
| BUG-NEW-009 | args.rs | BAIXO | Warning em stderr para flags desconhecidas |
| BUG-NEW-011 | bridge+mcp_client+protocol+server | FEATURE | MCP Prompts API completa |

### Verificação

```
cargo build -p aion-claw-bin   → OK (warnings conhecidos apenas)
cargo test -p aion-claw-bin    → 77 PASS, 0 FAIL, 0 IGNORED
Binary release: 8.5MB (motor2/fala/aionui/resources/bundled-aion-claw/linux-x64/aion-claw)
```

**Método de aplicação:** diff mostrou que main é superset puro do motor2 (nenhum código único em motor2).
`provider.rs`, `session_manager.rs` e `main.rs` são byte-idênticos entre os dois repositórios.
Arquivos copiados com `cp` e verificados com `diff` (todos IDENTICAL).

---
*Atualização aplicada em 16/05/2026. Todos os 77 testes passando no motor2.*
