# Big Pickle

## Informações do Modelo

- **Nome**: Big Pickle
- **Provider**: OpenCode
- **Status**: Disponível
- **ID do Modelo**: `big-pickle`
- **Contexto**: 128K tokens

## Características

- Modelo atual sendo usado neste chat
- Gratuito via OpenCode Zen
- Acessível via API externa com chave Zen

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "big-pickle",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso Recomendados

- Uso geral
- Testes e experimentos
- Acesso programático via API
