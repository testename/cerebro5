# MiMo V2 Flash

## Informações do Modelo

- **Nome**: MiMo V2 Flash
- **Provider**: Gitlawb Opengateway
- **Status**: Disponível
- **ID do Modelo**: `mimo-v2-flash`

## Características

- Modelo mais rápido da família MiMo
- Latência ultra-baixa
- Ideal para respostas rápidas
- Menor consumo de recursos

## Como Usar

### No OpenClaude

```bash
/model mimo-v2-flash
```

### Via Configuração

Edite `~/.openclaude/settings.json`:

```json
{
  "model": "mimo-v2-flash"
}
```

### Via API

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2-flash",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

## Casos de Uso Recomendados

- Respostas rápidas em tempo real
- Automações que precisam de baixa latência
- Tarefas simples e repetitivas
- Interações conversacionais
- Quando velocidade é prioridade sobre profundidade
