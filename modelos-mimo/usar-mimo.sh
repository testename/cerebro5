#!/bin/bash
# Script para usar o MiMo via cURL (qualquer linguagem)
# Não precisa de chave API - é gratuito!

MODEL="${1:-mimo-v2.5-pro}"
MENSAGEM="${2:-Olá! Quem é você?}"

curl -s -X POST "https://opengateway.gitlawb.com/v1/xiaomi-mimo/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer qualquer-coisa" \
  -d "{
    \"model\": \"$MODEL\",
    \"messages\": [{\"role\": \"user\", \"content\": \"$MENSAGEM\"}]
  }" | jq -r '.choices[0].message.content'
