#!/bin/bash
# Script para usar os modelos OpenCode via cURL
# Requer: export OPENCODE_ZEN_KEY="sua_chave"

MODEL="${1:-kimi-k2.5-free}"
MENSAGEM="${2:-Olá! Quem é você?}"

if [ -z "$OPENCODE_ZEN_KEY" ]; then
  echo "Erro: Defina OPENCODE_ZEN_KEY primeiro"
  echo "Obtenha sua chave em https://opencode.ai/auth"
  exit 1
fi

curl -s -X POST "https://opencode.ai/zen/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENCODE_ZEN_KEY" \
  -d "{
    \"model\": \"$MODEL\",
    \"messages\": [{\"role\": \"user\", \"content\": \"$MENSAGEM\"}]
  }" | jq -r '.choices[0].message.content'
