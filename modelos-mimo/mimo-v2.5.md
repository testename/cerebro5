# MiMo V2.5

## Informações do Modelo

- **Nome**: MiMo V2.5
- **Provider**: Gitlawb Opengateway
- **Status**: Disponível
- **ID do Modelo**: `mimo-v2.5`

## Características

- Versão base do MiMo V2.5
- Bom desempenho geral
- Rápido e eficiente
- Adequado para tarefas variadas

## Como Usar

### No OpenClaude

```bash
/model mimo-v2.5
```

### Via Configuração

Edite `~/.openclaude/settings.json`:

```json
{
  "model": "mimo-v2.5"
}
```

### Via API

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2.5",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

## Casos de Uso Recomendados

- Tarefas gerais de programação
- Consultas rápidas
- Geração de código simples
- Explicações e documentação
