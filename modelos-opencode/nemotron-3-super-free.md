# Nemotron 3 Super Free

## Informações do Modelo

- **Nome**: Nemotron 3 Super Free
- **Provider**: NVIDIA
- **ID do Modelo**: `nemotron-3-super-free`
- **Contexto**: 204K tokens
- **Max Tokens**: 128K

## Características

- Modelo da NVIDIA com suporte a reasoning
- Contexto grande de 204K tokens
- Ótimo para tarefas que exigem raciocínio profundo

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "nemotron-3-super-free",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso

- Raciocínio matemático e lógico
- Tarefas que exigem pensamento estruturado
- Análise profunda de código
- Problemas de engenharia complexos
- Pesquisa e análise técnica
