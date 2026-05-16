# MiniMax M2.7 Free

## Informações do Modelo

- **Nome**: MiniMax M2.7 Free
- **Provider**: MiniMax
- **ID do Modelo**: `minimax-m2.7-free`
- **Contexto**: 200K tokens

## Características

- Contexto grande de 200K tokens
- Suporte a reasoning
- Ótimo para documentos longos

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "minimax-m2.7-free",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso

- Análise de documentos longos
- Processamento de grandes arquivos de código
- Contextos que exigem muita memória
- Revisão de código extenso
- Tarefas com histórico grande de conversa
