# GPT-5 Nano

## Informações do Modelo

- **Nome**: GPT-5 Nano
- **Provider**: OpenAI
- **ID do Modelo**: `gpt-5-nano`
- **Contexto**: 128K tokens

## Características

- Modelo mais leve e rápido da OpenAI
- Menor latência entre os gratuitos
- Ideal para tarefas simples e rápidas
- Consumo eficiente de recursos

## Como Usar

### Via API (externa, com chave Zen)

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"

curl -X POST https://opencode.ai/zen/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d '{
    "model": "gpt-5-nano",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

### Chave Zen

Obtenha sua chave gratuita em: https://opencode.ai/auth

## Casos de Uso

- Respostas rápidas em tempo real
- Automações que precisam de baixa latência
- Tarefas simples e repetitivas
- Interações conversacionais
- Quando velocidade é prioridade
