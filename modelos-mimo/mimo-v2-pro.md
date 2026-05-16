# MiMo V2 Pro

## Informações do Modelo

- **Nome**: MiMo V2 Pro
- **Provider**: Gitlawb Opengateway
- **Status**: Disponível
- **ID do Modelo**: `mimo-v2-pro`

## Características

- Versão profissional do MiMo V2
- Bom equilíbrio entre desempenho e velocidade
- adequado para a maioria das tarefas
- Versão estável e confiável

## Como Usar

### No OpenClaude

```bash
/model mimo-v2-pro
```

### Via Configuração

Edite `~/.openclaude/settings.json`:

```json
{
  "model": "mimo-v2-pro"
}
```

### Via API

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2-pro",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

## Casos de Uso Recomendados

- Desenvolvimento geral de software
- Tarefas de programação do dia a dia
- Análise de código
- Documentação
- Consultas técnicas
