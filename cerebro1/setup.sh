#!/bin/bash
# =============================================================================
#  AIONUI — SETUP SCRIPT
#  Escrito com base na auditoria completa de 10/05/2026.
#  Ver GUIA_SETUP_COMPLETO.txt para detalhes de cada decisão.
#
#  O QUE ESTE SCRIPT FAZ (80%):
#    1. Verifica pré-requisitos (clone na raiz, bun disponível)
#    2. Instala dependências (HUSKY=0 bun install)
#    3. Compila o frontend React (bun run build:renderer:web)
#    4. Verifica o resultado
#
#  O QUE O REPLIT AGENT FAZ (20% restantes):
#    - Conecta 4 integrações de IA (OpenAI, Anthropic, Gemini, OpenRouter)
#    - Configura e inicia o workflow AionUI na porta 3000
#
#  USO:
#    bash setup.sh
# =============================================================================

set -e

WORKSPACE_ROOT="/home/runner/workspace"
AIONUI_SUBPATH="motor8/motor2/fala/aionui"
AIONUI_DIR="$WORKSPACE_ROOT/$AIONUI_SUBPATH"

echo ""
echo "============================================================"
echo "  AIONUI — SETUP"
echo "============================================================"
echo ""

# -----------------------------------------------------------------------------
# PRÉ-REQUISITO 1 — Verificar que o clone foi feito na raiz do workspace
# -----------------------------------------------------------------------------
# start-dev.sh tem path hardcoded: AIONUI_DIR="/home/runner/workspace/motor8/..."
# Se o clone não foi para a raiz, o servidor não inicia.
# -----------------------------------------------------------------------------
if [ ! -d "$AIONUI_DIR" ]; then
  echo "❌ ERRO CRÍTICO: Diretório não encontrado:"
  echo "   $AIONUI_DIR"
  echo ""
  echo "   CAUSA: O repositório NÃO foi clonado na raiz do workspace."
  echo ""
  echo "   SOLUÇÃO: Clone novamente com o ponto no final:"
  echo "   git clone <URL_DO_REPOSITORIO> ."
  echo "                                  ^"
  echo "                             (ponto obrigatório)"
  echo ""
  echo "   Ver GUIA_SETUP_COMPLETO.txt → PROBLEMA CRÍTICO #1"
  exit 1
fi

echo "✅ Clone na raiz confirmado: $AIONUI_DIR"
echo ""

# -----------------------------------------------------------------------------
# PRÉ-REQUISITO 2 — Verificar que bun está disponível
# -----------------------------------------------------------------------------
if ! command -v bun &> /dev/null; then
  echo "❌ ERRO: bun não encontrado."
  echo ""
  echo "   CAUSA: O .replit com 'modules = [\"bun-1.3\"]' não foi lido."
  echo "   Isso acontece quando o clone não foi feito na raiz do workspace."
  echo ""
  echo "   SOLUÇÃO: Verifique que o .replit está na raiz e aguarde"
  echo "   o Replit recarregar os módulos (pode levar alguns segundos)."
  exit 1
fi

echo "✅ bun $(bun --version) disponível"
echo ""

# -----------------------------------------------------------------------------
# PASSO 1/2 — Instalar dependências
# -----------------------------------------------------------------------------
# HUSKY=0: desabilita o husky (falha com ".git can't be found" em clone novo)
# Sem esta flag: husky retorna exit code 1 e o script aborta
#
# keytar SEMPRE falha (libsecret não existe no Replit) — ESPERADO e inofensivo.
# O postinstall.js tem try-catch que captura o erro e continua com exit 0.
# better-sqlite3 compila com sucesso (módulo crítico para o banco de dados).
#
# Ver GUIA_SETUP_COMPLETO.txt → PROBLEMA #3 e PROBLEMA #4
# -----------------------------------------------------------------------------
echo "------------------------------------------------------------"
echo "  PASSO 1/2 — Instalando dependências..."
echo "------------------------------------------------------------"
echo "  Nota: avisos de 'keytar' e 'libsecret' são esperados e inofensivos."
echo ""

cd "$AIONUI_DIR"
HUSKY=0 bun install

echo ""
echo "✅ Dependências instaladas."
echo ""

# -----------------------------------------------------------------------------
# PASSO 2/2 — Compilar o frontend React
# -----------------------------------------------------------------------------
# out/renderer/ não está no repositório (gitignored).
# Sem este build, o servidor sobe mas não serve o frontend.
# Duração: ~45-60 segundos.
# -----------------------------------------------------------------------------
echo "------------------------------------------------------------"
echo "  PASSO 2/2 — Compilando o frontend (~45-60 segundos)..."
echo "------------------------------------------------------------"
echo ""

bun run build:renderer:web

echo ""
echo "✅ Frontend compilado."
echo ""

# -----------------------------------------------------------------------------
# VERIFICAÇÃO FINAL
# -----------------------------------------------------------------------------
if [ -f "$AIONUI_DIR/out/renderer/index.html" ]; then
  echo "✅ Build verificado: out/renderer/index.html existe."
else
  echo "⚠️  AVISO: out/renderer/index.html não encontrado."
  echo "   O build pode ter falhado. Verifique os logs acima."
fi

# -----------------------------------------------------------------------------
# PRÓXIMOS PASSOS
# -----------------------------------------------------------------------------
echo ""
echo "============================================================"
echo "  SETUP CONCLUÍDO — 80% pronto"
echo "============================================================"
echo ""
echo "  Falta apenas o Replit Agent conectar as integrações de IA"
echo "  e iniciar o servidor. Envie esta mensagem ao agente:"
echo ""
echo "  ┌─────────────────────────────────────────────────────┐"
echo "  │ Leia o GUIA_SETUP_COMPLETO.txt e execute o Passo 4  │"
echo "  │ para deixar o AionUI 100% funcional.                │"
echo "  └─────────────────────────────────────────────────────┘"
echo ""
echo "  Após o agente terminar:"
echo "    URL:   http://localhost:3000"
echo "    User:  admin"
echo "    Pass:  1Aj55VxNvvNb"
echo ""
echo "============================================================"
