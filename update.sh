#!/bin/bash

# ==============================================================================
# Script de Actualización - IoT Car Control Backend
# ==============================================================================
# Este script actualiza el backend sin perder la configuración
# Uso: bash update.sh
# ==============================================================================

set -e

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  🔄 Actualización - IoT Car Control Backend                 ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Verificar si estamos en la carpeta correcta
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encuentra package.json"
    echo "   Ejecuta este script desde la carpeta backendws/"
    exit 1
fi

# Guardar .env actual
echo "💾 Guardando configuración actual..."
if [ -f ".env" ]; then
    cp .env .env.backup
    echo "✅ Backup de .env creado (.env.backup)"
else
    echo "⚠️  No se encontró archivo .env"
fi
echo ""

# Si usas Git, hacer pull
if [ -d ".git" ]; then
    echo "📥 Descargando últimos cambios desde Git..."
    git pull origin master
    echo "✅ Código actualizado"
else
    echo "⚠️  No es un repositorio Git, actualiza los archivos manualmente"
fi
echo ""

# Instalar/actualizar dependencias
echo "📦 Actualizando dependencias..."
npm install
echo "✅ Dependencias actualizadas"
echo ""

# Reiniciar backend
echo "🔄 Reiniciando backend..."
pm2 restart iot-backend
echo "✅ Backend reiniciado"
echo ""

# Mostrar estado
echo "📊 Estado actual:"
pm2 status
echo ""

echo "✅ Actualización completada"
echo ""
echo "📝 Ver logs: pm2 logs iot-backend"
