# MiMo V2.5 Pro

## Informações do Modelo

- **Nome**: MiMo V2.5 Pro
- **Provider**: Gitlawb Opengateway
- **Status**: Recomendado (padrão)
- **ID do Modelo**: `mimo-v2.5-pro`

## Características

- Modelo mais avançado da família MiMo
- Melhor desempenho em tarefas complexas
- Maior capacidade de raciocínio
- Ideal para código, análise e tarefas que exigem alta precisão

## Como Usar

### No OpenClude

```bash
/model mimo-v2.5-pro
```

### Via Configuração

Edite `~/.openclaude/settings.json`:

```json
{
  "model": "mimo-v2.5-pro"
}
```

### Via API

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2.5-pro",
    "messages": [{"role": "user", "content": "Olá"}]
  }'
```

## Casos de Uso Recomendados

- Desenvolvimento de software complexo
- Análise de código avançada
- Tarefas de raciocínio lógico
- Geração de código de alta qualidade
- Resolução de problemas difíceis
