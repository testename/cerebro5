# Kimi K2.5 Free

## Informações do Modelo

- **Nome**: Kimi K2.5 Free
- **Provider**: Moonshot AI
- **Status**: Recomendado
- **ID do Modelo**: `kimi-k2.5-free`
- **Contexto**: 256K tokens

## Características

- Modelo mais avançado entre os gratuitos
- Maior capacidade de raciocínio (reasoning)
- Contexto enorme de 256K tokens
- Melhor desempenho em tarefas complexas

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "kimi-k2.5-free",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso

- Desenvolvimento de software complexo
- Análise de código avançada
- Tarefas de raciocínio lógico
- Geração de código de alta qualidade
- Resolução de problemas difíceis
