# Referência Rápida - Modelos MiMo

## IDs dos Modelos para API

| Modelo | ID |
|--------|-----|
| MiMo V2.5 Pro | `mimo-v2.5-pro` |
| MiMo V2 Pro | `mimo-v2-pro` |
| MiMo V2.5 | `mimo-v2.5` |
| MiMo V2 Omni | `mimo-v2-omni` |
| MiMo V2 Flash | `mimo-v2-flash` |

## Comandos Rápidos OpenClaude

```bash
# Trocar de modelo
/model mimo-v2.5-pro
/model mimo-v2-pro
/model mimo-v2.5
/model mimo-v2-omni
/model mimo-v2-flash
```

## Endpoint da API

```
POST https://api.gitlawb.com/v1/chat/completions
```

## Headers Necessários

```
Content-Type: application/json
Authorization: Bearer SUA_CHAVE_API
```

## Exemplo de Requisição (cURL)

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2.5-pro",
    "messages": [
      {"role": "system", "content": "Você é um assistente útil."},
      {"role": "user", "content": "Explique como usar a API."}
    ],
    "temperature": 0.7,
    "max_tokens": 2048
  }'
```

## Parâmetros Comuns

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `model` | string | ID do modelo (obrigatório) |
| `messages` | array | Lista de mensagens (obrigatório) |
| `temperature` | float | Criatividade (0.0-2.0) |
| `max_tokens` | int | Máximo de tokens na resposta |
| `top_p` | float | Nucleus sampling (0.0-1.0) |
| `stream` | boolean | Resposta em streaming |

## Qual Modelo Usar?

- **Precisão máxima?** → MiMo V2.5 Pro
- **Uso geral?** → MiMo V2 Pro
- **Equilíbrio?** → MiMo V2.5
- **Imagens?** → MiMo V2 Omni
- **Velocidade?** → MiMo V2 Flash
