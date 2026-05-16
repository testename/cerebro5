# MiMo V2 Omni

## Informações do Modelo

- **Nome**: MiMo V2 Omni
- **Provider**: Gitlawb Opengateway
- **Status**: Disponível
- **ID do Modelo**: `mimo-v2-omni`

## Características

- Modelo multimodal (texto e imagem)
- Versátil para diferentes tipos de entrada
- Bom para análise de imagens
- Capacidade de processar múltiplos formatos

## Como Usar

### No OpenClaude

```bash
/model mimo-v2-omni
```

### Via Configuração

Edite `~/.openclaude/settings.json`:

```json
{
  "model": "mimo-v2-omni"
}
```

### Via API

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SUA_CHAVE" \
  -d '{
    "model": "mimo-v2-omni",
    "messages": [
      {
        "role": "user",
        "content": [
          {"type": "text", "text": "Descreva esta imagem"},
          {"type": "image_url", "image_url": {"url": "https://exemplo.com/imagem.jpg"}}
        ]
      }
    ]
  }'
```

## Casos de Uso Recomendados

- Análise de imagens
- Tarefas que envolvem múltiplos tipos de mídia
- Descrição de screenshots
- Análise visual de código/interface
