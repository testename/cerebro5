# GLM-5 Free

## Informações do Modelo

- **Nome**: GLM-5 Free
- **Provider**: Zhipu AI
- **ID do Modelo**: `glm-5-free`
- **Contexto**: 128K tokens

## Características

- Suporte a reasoning (raciocínio)
- Excelente desempenho em português
- Modelo da série GLM (Zhipu)

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "glm-5-free",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso

- Uso geral do dia a dia
- Tarefas de programação
- Tradução e texto em português
- Raciocínio lógico
- Consultas técnicas
