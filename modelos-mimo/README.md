# Modelos MiMo via Opengateway

Documentação completa sobre os modelos MiMo disponíveis através do Gitlawb Opengateway.

## Modelos Disponíveis

| # | Modelo | Provider | Status |
|---|--------|----------|--------|
| 1 | MiMo V2.5 Pro | Gitlawb Opengateway | Recomendado |
| 2 | MiMo V2 Pro | Gitlawb Opengateway | Disponível |
| 3 | MiMo V2.5 | Gitlawb Opengateway | Disponível |
| 4 | MiMo V2 Omni | Gitlawb Opengateway | Disponível |
| 5 | MiMo V2 Flash | Gitlawb Opengateway | Disponível |

## Como Conectar

### Configuração no OpenClaude

Para usar os modelos MiMo via Opengateway, configure o arquivo `settings.json` do OpenClaude:

```json
{
  "model": "mimo-v2.5-pro",
  "env": {}
}
```

### Selecionando um Modelo

Use o comando `/model` no OpenClaude para alternar entre os modelos disponíveis:

```
/model mimo-v2.5-pro
/model mimo-v2-pro
/model mimo-v2.5
/model mimo-v2-omni
/model mimo-v2-flash
```

### Via API (Programático)

Para conectar diretamente via API, utilize o endpoint do Opengateway:

```bash
curl -X POST https://api.gitlawb.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "mimo-v2.5-pro",
    "messages": [
      {"role": "user", "content": "Sua mensagem aqui"}
    ]
  }'
```

## Detalhes dos Modelos

Consulte os arquivos individuais na pasta para mais detalhes sobre cada modelo:

- [MiMo V2.5 Pro](./mimo-v2.5-pro.md)
- [MiMo V2 Pro](./mimo-v2-pro.md)
- [MiMo V2.5](./mimo-v2.5.md)
- [MiMo V2 Omni](./mimo-v2-omni.md)
- [MiMo V2 Flash](./mimo-v2-flash.md)
