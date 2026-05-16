# PLANO DE IMPLEMENTAÇÃO — MODELOS NATIVOS (MiMo + OpenCode Zen)

**Data:** 2026-05-16  
**Status:** EM EXECUÇÃO

---

## Objetivo

Implementar nativamente os modelos das pastas `modelos-mimo` e `modelos-opencode` no AionUI,
de forma que funcionem em qualquer ambiente (clone de repositório) sem configuração manual adicional.

---

## Modelos

### Gitlawb Opengateway (MiMo)
- **Endpoint:** `https://api.gitlawb.com/v1` (OpenAI-compatible)
- **Autenticação:** Bearer token (API Key do usuário)
- **Modelos:**
  - `mimo-v2.5-pro` — Mais avançado, melhor raciocínio
  - `mimo-v2-pro` — Equilibrado
  - `mimo-v2.5` — Versão base V2.5
  - `mimo-v2-omni` — Multimodal
  - `mimo-v2-flash` — Ultra-rápido

### OpenCode Zen (Modelos Gratuitos)
- **Endpoint:** `https://opencode.ai/zen/v1` (OpenAI-compatible)
- **Autenticação:** Bearer token (chave gratuita de https://opencode.ai/auth)
- **Modelos:**
  - `kimi-k2.5-free` — 256K contexto, melhor raciocínio
  - `glm-5-free` — 128K contexto
  - `minimax-m2.7-free` — 200K contexto
  - `gpt-5-nano` — 128K contexto
  - `nemotron-3-super-free` — 204K contexto (NVIDIA)
  - `big-pickle` — 128K contexto

---

## Arquitetura de Implementação

```
Frontend (Renderer)                    Backend (Process)
─────────────────                      ─────────────────
modelPlatforms.ts                      modelBridge.ts
  └─ MODEL_PLATFORMS[]                   └─ fetchModelList()
       ├─ Gitlawb Opengateway ──────────────► isGitlawbOpengateAPI()
       └─ OpenCode Zen         ──────────────► isOpenCodeZenAPI()
```

### Por que "nativos"?
- Plataformas aparecem NO dropdown de ADD MODEL automaticamente
- Listas de modelos são **hardcoded** (não requerem API key para listar)
- Usuário só precisa fornecer sua API key e já pode usar
- Funciona em qualquer clone do repositório

### Extensibilidade futura
- Para adicionar novos provedores do mesmo estilo:
  1. Adicionar entrada em `MODEL_PLATFORMS[]` com `platform: 'custom'` e `baseUrl`
  2. Adicionar hardcoded model list em `fetchModelList()` com função de detecção de URL
  3. A UI já renderiza automaticamente

---

## Fases de Implementação

### FASE 1 — Pré-análise [CONCLUÍDA]
- [x] Análise das pastas modelos-mimo e modelos-opencode
- [x] Análise da arquitetura AionUI (modelPlatforms.ts, modelBridge.ts)
- [x] Identificação dos arquivos compilados (dist-server/server.mjs, out/renderer/assets/)
- [x] Identificação dos pontos exatos de modificação

### FASE 2 — Modificação dos fontes TypeScript [EM EXECUÇÃO]
- [ ] `src/renderer/utils/model/modelPlatforms.ts` — Adicionar plataformas
- [ ] `src/process/bridge/modelBridge.ts` — Adicionar model lists hardcoded
- [ ] Mirror em `src/src/` (cópia idêntica)

### FASE 3 — Criação de logos SVG
- [ ] `gitlawb.svg` — Logo para Gitlawb Opengateway
- [ ] `opencode.svg` — Logo para OpenCode Zen

### FASE 4 — Patch dos compilados (dist-server/server.mjs)
- [ ] Inserir checks `isGitlawbOpengateAPI` e `isOpenCodeZenAPI`
- [ ] Inserir funções helper de detecção de URL

### FASE 5 — Patch do renderer (ModeSettings-*.js)
- [ ] Adicionar entradas ao MODEL_PLATFORMS (array Y)
- [ ] Adicionar entradas ao agentLogo lookup (array le)

### FASE 6 — Testes Reais
- [ ] Iniciar servidor: `PORT=8081 bash motor8/motor2/fala/aionui/start-dev.sh`
- [ ] Verificar aparecimento de "Gitlawb Opengateway (MiMo)" em Settings > Model
- [ ] Verificar aparecimento de "OpenCode Zen" em Settings > Model
- [ ] Verificar lista de modelos de cada plataforma
- [ ] Testar envio de mensagem com modelo MiMo
- [ ] Testar envio de mensagem com modelo OpenCode

---

## Erros/Bugs identificados na Pré-análise

### EDGE CASES
1. **API key vazia ao listar modelos**: Sem hardcoded list, API retorna 401 → erro na UI. SOLUÇÃO: Hardcoded lists ignoram API key.
2. **Detecção de URL**: Usar URL parser nativo (não regex) para evitar URL injection attacks (como faz isMiniMaxAPI).
3. **Arquivos compilados**: App roda de dist-server/server.mjs (compilado) — precisa patch direto + modificação de fonte.
4. **Mirror src/src/**: Diretório src/src/ é cópia idêntica de src/ — ambos precisam ser modificados.

---

## Status das Fases

| Fase | Status | Resultado |
|------|--------|-----------|
| FASE 1 — Pré-análise | ✅ CONCLUÍDA | - |
| FASE 2 — Fontes TS | ⏳ | - |
| FASE 3 — Logos | ⏳ | - |
| FASE 4 — server.mjs | ⏳ | - |
| FASE 5 — ModeSettings | ⏳ | - |
| FASE 6 — Testes | ⏳ | - |
