#!/bin/bash

# ==============================================================================
# Script de Diagnóstico - IoT Car Control Backend
# ==============================================================================
# Este script verifica la configuración y detecta problemas comunes
# Uso: bash diagnostico.sh
# ==============================================================================

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  🔍 Diagnóstico - IoT Car Control Backend                   ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# ==============================================================================
# 1. Verificar Node.js
# ==============================================================================
echo "📦 Verificando Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js instalado: $NODE_VERSION"
else
    echo "❌ Node.js NO está instalado"
    echo "   Instala con: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt install -y nodejs"
fi
echo ""

# ==============================================================================
# 2. Verificar NPM
# ==============================================================================
echo "📦 Verificando NPM..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo "✅ NPM instalado: $NPM_VERSION"
else
    echo "❌ NPM NO está instalado"
fi
echo ""

# ==============================================================================
# 3. Verificar PM2
# ==============================================================================
echo "📦 Verificando PM2..."
if command -v pm2 &> /dev/null; then
    PM2_VERSION=$(pm2 -v)
    echo "✅ PM2 instalado: $PM2_VERSION"
    echo ""
    echo "📊 Estado de PM2:"
    pm2 status
else
    echo "❌ PM2 NO está instalado"
    echo "   Instala con: sudo npm install -g pm2"
fi
echo ""

# ==============================================================================
# 4. Verificar estructura de archivos
# ==============================================================================
echo "📁 Verificando estructura de archivos..."
REQUIRED_FILES=(
    "package.json"
    ".env"
    "src/server.js"
    "src/db.js"
    "src/commandMap.js"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file NO ENCONTRADO"
    fi
done
echo ""

# ==============================================================================
# 5. Verificar dependencias
# ==============================================================================
echo "📦 Verificando dependencias..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules existe"
    
    REQUIRED_MODULES=("express" "ws" "mysql2" "cors" "dotenv")
    for module in "${REQUIRED_MODULES[@]}"; do
        if [ -d "node_modules/$module" ]; then
            echo "  ✅ $module"
        else
            echo "  ❌ $module NO INSTALADO"
        fi
    done
else
    echo "❌ node_modules NO existe"
    echo "   Ejecuta: npm install"
fi
echo ""

# ==============================================================================
# 6. Verificar archivo .env
# ==============================================================================
echo "⚙️  Verificando configuración (.env)..."
if [ -f ".env" ]; then
    echo "✅ Archivo .env existe"
    echo ""
    echo "Configuración actual:"
    echo "------------------------------------------------------------"
    cat .env | grep -v "PASSWORD" | grep -v "#"
    echo "------------------------------------------------------------"
    echo ""
    
    # Verificar variables requeridas
    if grep -q "DB_HOST=" .env; then
        echo "✅ DB_HOST configurado"
    else
        echo "❌ DB_HOST NO configurado"
    fi
    
    if grep -q "DB_USER=" .env; then
        echo "✅ DB_USER configurado"
    else
        echo "❌ DB_USER NO configurado"
    fi
    
    if grep -q "DB_PASSWORD=" .env; then
        echo "✅ DB_PASSWORD configurado"
    else
        echo "❌ DB_PASSWORD NO configurado"
    fi
else
    echo "❌ Archivo .env NO existe"
    echo "   Copia desde: cp .env.example .env"
fi
echo ""

# ==============================================================================
# 7. Verificar puerto 5500
# ==============================================================================
echo "🔌 Verificando puerto 5500..."
if command -v lsof &> /dev/null; then
    PORT_USED=$(sudo lsof -i :5500 2>/dev/null)
    if [ -n "$PORT_USED" ]; then
        echo "✅ Puerto 5500 está en uso (backend corriendo)"
        echo "$PORT_USED"
    else
        echo "⚠️  Puerto 5500 NO está en uso (backend no está corriendo)"
    fi
else
    echo "⚠️  No se puede verificar (lsof no instalado)"
fi
echo ""

# ==============================================================================
# 8. Verificar conectividad a RDS
# ==============================================================================
echo "🔗 Verificando conectividad a base de datos..."
if [ -f ".env" ]; then
    DB_HOST=$(grep DB_HOST .env | cut -d '=' -f2)
    DB_PORT=$(grep DB_PORT .env | cut -d '=' -f2)
    
    if command -v nc &> /dev/null; then
        if nc -zv -w5 $DB_HOST $DB_PORT 2>&1 | grep -q "succeeded"; then
            echo "✅ Conexión TCP a RDS exitosa ($DB_HOST:$DB_PORT)"
        else
            echo "❌ No se puede conectar a RDS ($DB_HOST:$DB_PORT)"
            echo "   Verifica:"
            echo "   - Security Group de RDS permite conexiones desde EC2"
            echo "   - Las credenciales en .env son correctas"
        fi
    elif command -v telnet &> /dev/null; then
        timeout 5 telnet $DB_HOST $DB_PORT &> /dev/null
        if [ $? -eq 0 ]; then
            echo "✅ Conexión TCP a RDS exitosa"
        else
            echo "❌ No se puede conectar a RDS"
        fi
    else
        echo "⚠️  No se puede verificar (nc/telnet no instalado)"
    fi
fi
echo ""

# ==============================================================================
# 9. Verificar logs de PM2
# ==============================================================================
echo "📝 Últimas líneas de logs..."
if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "iot-backend"; then
        echo "Últimos logs de salida:"
        echo "------------------------------------------------------------"
        pm2 logs iot-backend --nostream --lines 10
        echo "------------------------------------------------------------"
    else
        echo "⚠️  Aplicación 'iot-backend' no está en PM2"
    fi
else
    echo "⚠️  PM2 no está instalado"
fi
echo ""

# ==============================================================================
# 10. Probar API localmente
# ==============================================================================
echo "🧪 Probando API localmente..."
if command -v curl &> /dev/null; then
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5500/api/health)
    if [ "$HTTP_CODE" = "200" ]; then
        echo "✅ API responde correctamente (HTTP 200)"
        echo "Respuesta:"
        curl -s http://localhost:5500/api/health | json_pp 2>/dev/null || curl -s http://localhost:5500/api/health
    else
        echo "❌ API no responde (HTTP $HTTP_CODE)"
    fi
else
    echo "⚠️  curl no está instalado"
fi
echo ""

# ==============================================================================
# 11. Obtener IP pública
# ==============================================================================
echo "🌐 IP Pública de EC2..."
PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null)
if [ -n "$PUBLIC_IP" ]; then
    echo "✅ IP Pública: $PUBLIC_IP"
    echo ""
    echo "URLs externas:"
    echo "  API REST:  http://$PUBLIC_IP:5500/api"
    echo "  WebSocket: ws://$PUBLIC_IP:5500/ws"
    echo ""
    echo "Prueba desde tu PC:"
    echo "  curl http://$PUBLIC_IP:5500/api/health"
else
    echo "⚠️  No se pudo obtener IP pública (¿no es EC2?)"
fi
echo ""

# ==============================================================================
# 12. Verificar Security Group
# ==============================================================================
echo "🔐 Recordatorio sobre Security Group..."
echo "Verifica en AWS Console que el Security Group tenga:"
echo "  - Tipo: Custom TCP"
echo "  - Puerto: 5500"
echo "  - Origen: 0.0.0.0/0"
echo ""

# ==============================================================================
# RESUMEN
# ==============================================================================
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  📋 Resumen del Diagnóstico                                  ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

ERRORS=0

if ! command -v node &> /dev/null; then
    echo "❌ Instalar Node.js"
    ((ERRORS++))
fi

if ! command -v pm2 &> /dev/null; then
    echo "❌ Instalar PM2"
    ((ERRORS++))
fi

if [ ! -f ".env" ]; then
    echo "❌ Crear archivo .env"
    ((ERRORS++))
fi

if [ ! -d "node_modules" ]; then
    echo "❌ Ejecutar npm install"
    ((ERRORS++))
fi

if ! pm2 list | grep -q "iot-backend"; then
    echo "❌ Iniciar backend con PM2"
    ((ERRORS++))
fi

if [ $ERRORS -eq 0 ]; then
    echo "✅ No se detectaron problemas críticos"
else
    echo ""
    echo "Se detectaron $ERRORS problema(s) que requieren atención"
fi

echo ""
echo "📚 Más información: cat INSTALACION_EC2.md"
