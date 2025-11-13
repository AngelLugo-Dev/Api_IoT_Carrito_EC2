# 🚀 Guía Rápida de Instalación en EC2

## ⚡ Instalación en 3 Pasos

### 1️⃣ Subir el código a EC2

```bash
# Opción A: Clonar desde Git
git clone https://github.com/AngelLugo-Dev/frontend-web-iot.git
cd frontend-web-iot/backendws

# Opción B: Subir con SCP desde tu PC
scp -i tu-clave.pem -r backendws ubuntu@EC2_PUBLIC_IP:~
```

### 2️⃣ Ejecutar instalador automático

```bash
cd backendws
chmod +x *.sh
bash install.sh
```

El script instalará:

- ✅ Node.js
- ✅ Dependencias npm
- ✅ PM2
- ✅ Configuración .env
- ✅ Backend corriendo 24/7

### 3️⃣ Configurar Security Group

En AWS Console → EC2 → Security Groups:

- Agregar regla: **Custom TCP, Puerto 5500, Origen 0.0.0.0/0**

## ✅ Verificar que Funciona

```bash
# Desde EC2
curl http://localhost:5500/api/health

# Desde tu PC
curl http://54.204.39.238:5500/api/health
```

## 🎯 URLs Finales

### Producción Actual:

- **API REST**: `http://54.204.39.238:5500/api`
- **WebSocket**: `ws://54.204.39.238:5500/ws`
- **Health**: `http://54.204.39.238:5500/api/health`
- **Frontend**: `https://angellugo-dev.github.io/Front-Carrito-IoT-WS/`

## 📝 Comandos Esenciales

```bash
pm2 status              # Ver estado
pm2 logs iot-backend    # Ver logs
pm2 restart iot-backend # Reiniciar
bash diagnostico.sh     # Detectar problemas
```

## 🔧 Si Algo Falla

```bash
# Ejecutar diagnóstico
bash diagnostico.sh

# Ver guía completa
cat INSTALACION_EC2.md
```

---

**¡Listo!** Tu backend estará corriendo en `http://TU_IP_EC2:5500`
