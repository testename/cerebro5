# Referência Rápida — API dos Modelos OpenCode Gratuitos

## IDs dos Modelos

| Modelo | ID |
|--------|-----|
| Big Pickle | `big-pickle` |
| Kimi K2.5 Free | `kimi-k2.5-free` |
| GLM-5 Free | `glm-5-free` |
| MiniMax M2.7 Free | `minimax-m2.7-free` |
| GPT-5 Nano | `gpt-5-nano` |
| Nemotron 3 Super Free | `nemotron-3-super-free` |

## Endpoint

```
POST https://opencode.ai/zen/v1/chat/completions
```

## Headers

```
Content-Type: application/json
Authorization: Bearer SUA_CHAVE_ZEN
```

## Exemplo (cURL)

```bash
curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "kimi-k2.5-free",
    "messages": [
      {"role": "system", "content": "Você é um assistente útil."},
      {"role": "user", "content": "Explique como usar a API."}
    ],
    "temperature": 0.7,
    "max_tokens": 2048
  }'
```

## Parâmetros

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `model` | string | ID do modelo (obrigatório) |
| `messages` | array | Lista de mensagens (obrigatório) |
| `temperature` | float | Criatividade (0.0-2.0) |
| `max_tokens` | int | Máximo de tokens na resposta |
| `top_p` | float | Nucleus sampling (0.0-1.0) |
| `stream` | boolean | Resposta em streaming |

## Onde obter a chave

https://opencode.ai/auth
