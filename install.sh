#!/bin/bash

# ==============================================================================
# Script de Instalación Automática - IoT Car Control Backend
# ==============================================================================
# Este script instala y configura automáticamente el backend en EC2
# Uso: bash install.sh
# ==============================================================================

set -e  # Detener si hay algún error

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  🚀 Instalación Automática - IoT Car Control Backend        ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# ==============================================================================
# PASO 1: Actualizar Sistema
# ==============================================================================
echo "📦 [1/7] Actualizando sistema..."
if command -v apt &> /dev/null; then
    sudo apt update -y
    sudo apt upgrade -y
elif command -v yum &> /dev/null; then
    sudo yum update -y
fi
echo "✅ Sistema actualizado"
echo ""

# ==============================================================================
# PASO 2: Instalar Node.js
# ==============================================================================
echo "📦 [2/7] Instalando Node.js..."

if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js ya está instalado: $NODE_VERSION"
else
    if command -v apt &> /dev/null; then
        # Ubuntu/Debian
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt install -y nodejs
    elif command -v yum &> /dev/null; then
        # Amazon Linux 2
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
        source ~/.bashrc
        nvm install --lts
        nvm use --lts
    fi
    echo "✅ Node.js instalado: $(node -v)"
fi
echo ""

# ==============================================================================
# PASO 3: Instalar Git (si no está)
# ==============================================================================
echo "📦 [3/7] Verificando Git..."
if ! command -v git &> /dev/null; then
    if command -v apt &> /dev/null; then
        sudo apt install git -y
    elif command -v yum &> /dev/null; then
        sudo yum install git -y
    fi
    echo "✅ Git instalado"
else
    echo "✅ Git ya está instalado"
fi
echo ""

# ==============================================================================
# PASO 4: Crear archivo .env
# ==============================================================================
echo "⚙️  [4/7] Configurando variables de entorno..."

if [ ! -f .env ]; then
    cat > .env << 'EOF'
# Servidor
PORT=5500
HOST=0.0.0.0

# Base de datos RDS
DB_HOST=instance-iot.cjsq62eqm24v.us-east-1.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=Admin12345#!
DB_NAME=iot_car_control

# CORS (separar por coma si son varios)
CORS_ORIGINS=*,https://angellugo-dev.github.io
EOF
    echo "✅ Archivo .env creado"
    echo "⚠️  IMPORTANTE: Edita el archivo .env con tus credenciales reales"
    echo "   Ejecuta: nano .env"
else
    echo "✅ Archivo .env ya existe"
fi
echo ""

# ==============================================================================
# PASO 5: Instalar Dependencias
# ==============================================================================
echo "📦 [5/7] Instalando dependencias de Node.js..."
npm install
echo "✅ Dependencias instaladas"
echo ""

# ==============================================================================
# PASO 6: Instalar PM2
# ==============================================================================
echo "📦 [6/7] Instalando PM2..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
    echo "✅ PM2 instalado"
else
    echo "✅ PM2 ya está instalado"
fi
echo ""

# ==============================================================================
# PASO 7: Iniciar Backend con PM2
# ==============================================================================
echo "🚀 [7/7] Iniciando backend con PM2..."

# Detener si ya está corriendo
pm2 stop iot-backend 2>/dev/null || true
pm2 delete iot-backend 2>/dev/null || true

# Iniciar
pm2 start src/server.js --name iot-backend

# Guardar configuración
pm2 save

# Configurar inicio automático
pm2 startup | grep "sudo" | bash || true

echo "✅ Backend iniciado con PM2"
echo ""

# ==============================================================================
# RESUMEN
# ==============================================================================
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  ✅ Instalación Completada                                   ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "📊 Estado del backend:"
pm2 status
echo ""
echo "🔗 URLs de acceso:"
echo "   API REST:  http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):5500/api"
echo "   WebSocket: ws://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):5500/ws"
echo ""
echo "📝 Comandos útiles:"
echo "   Ver logs:      pm2 logs iot-backend"
echo "   Reiniciar:     pm2 restart iot-backend"
echo "   Detener:       pm2 stop iot-backend"
echo "   Estado:        pm2 status"
echo "   Monitoreo:     pm2 monit"
echo ""
echo "⚠️  RECORDATORIOS:"
echo "   1. Edita el archivo .env con tus credenciales: nano .env"
echo "   2. Abre el puerto 5500 en el Security Group de AWS"
echo "   3. Verifica la conexión a RDS MySQL"
echo "   4. Reinicia después de editar .env: pm2 restart iot-backend"
echo ""
echo "🧪 Prueba rápida:"
echo "   curl http://localhost:5500/api/health"
echo ""
