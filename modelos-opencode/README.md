# Modelos OpenCode 100% Gratuitos — API Externa

Modelos de IA gratuitos acessados via API do OpenCode Zen.

**Pré-requisito:** Obtenha sua chave Zen gratuita em https://opencode.ai/auth

## Modelos Disponíveis

| # | Modelo | Provider | Contexto | ID para API |
|---|--------|----------|----------|-------------|
| 1 | Kimi K2.5 Free | Moonshot AI | 256K tokens | `kimi-k2.5-free` |
| 2 | GLM-5 Free | Zhipu AI | 128K tokens | `glm-5-free` |
| 3 | MiniMax M2.7 Free | MiniMax | 200K tokens | `minimax-m2.7-free` |
| 4 | GPT-5 Nano | OpenAI | 128K tokens | `gpt-5-nano` |
| 5 | Nemotron 3 Super Free | NVIDIA | 204K tokens | `nemotron-3-super-free` |
| 6 | Big Pickle | OpenCode | 128K tokens | `big-pickle` |

## Endpoint da API

```
POST https://opencode.ai/zen/v1/chat/completions
```

Compatível com o formato OpenAI.

## Exemplo Rápido (cURL)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "kimi-k2.5-free",
    "messages": [
      {"role": "user", "content": "Sua mensagem aqui"}
    ]
  }'
```

## Detalhes dos Modelos

- [Big Pickle](./big-pickle.md)
- [Kimi K2.5 Free](./kimi-k2.5-free.md)
- [GLM-5 Free](./glm-5-free.md)
- [MiniMax M2.7 Free](./minimax-m2.7-free.md)
- [GPT-5 Nano](./gpt-5-nano.md)
- [Nemotron 3 Super Free](./nemotron-3-super-free.md)
