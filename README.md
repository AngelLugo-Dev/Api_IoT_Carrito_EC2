# Backend IoT Car Control - WebSocket Puro con Node.js

Backend simplificado con Express + WebSocket nativo (librería `ws`) y MySQL.

## 🚀 Instalación Rápida

### 1. Instalar Node.js

- Descargar Node.js 18 LTS o superior desde: https://nodejs.org/
- Verificar instalación:

```powershell
node --version
npm --version
```

### 2. Instalar Dependencias

```powershell
cd backendws
npm install
```

### 3. Configurar Base de Datos

Copiar `.env.example` a `.env` y editar si es necesario:

```powershell
cp .env.example .env
```

El archivo `.env` ya viene configurado con la instancia RDS:

```
DB_HOST=instance-iot.cjsq62eqm24v.us-east-1.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=Admin12345#!
DB_NAME=iot_car_control
```

### 4. Ejecutar el Servidor

```powershell
npm start
```

El servidor arrancará en: **http://0.0.0.0:5500**

## 📡 Endpoints REST

### Health Check

```
GET /api/health
```

Respuesta:

```json
{
  "status": "ok",
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

### Dispositivos

#### Listar todos los dispositivos

```
GET /api/devices
```

Respuesta:

```json
{
  "success": true,
  "devices": [
    {
      "id": 1,
      "device_name": "Carrito-1",
      "client_ip": "192.168.1.100",
      "country": null,
      "city": null,
      "created_at": "2025-11-12T10:00:00.000Z"
    }
  ]
}
```

#### Obtener un dispositivo

```
GET /api/devices/{id}
```

#### Registrar dispositivo

```
POST /api/devices/register
Content-Type: application/json

{
  "device_name": "Carrito-1",
  "country": "Mexico",
  "city": "CDMX"
}
```

### Movimientos

#### Enviar comando de movimiento

```
POST /api/movements/send
Content-Type: application/json

{
  "device_id": 1,
  "command": "forward",
  "duration_ms": 1000,
  "meta": {
    "origin": "rest"
  }
}
```

Comandos válidos:

- `forward` - Adelante
- `backward` - Atrás
- `left` - Giro 90° izquierda
- `right` - Giro 90° derecha
- `stop` - Detener
- `forward_left` - Vuelta adelante izquierda
- `forward_right` - Vuelta adelante derecha
- `backward_left` - Vuelta atrás izquierda
- `backward_right` - Vuelta atrás derecha
- `rotate_left` - Giro 360° izquierda
- `rotate_right` - Giro 360° derecha

#### 🎯 Obtener último movimiento registrado

```
GET /api/movements/last/{deviceId}
```

**Ejemplo:**

```
GET /api/movements/last/1
```

**Respuesta exitosa:**

```json
{
  "success": true,
  "movement": {
    "id": 45,
    "device_id": 1,
    "event_type": "movement",
    "status_clave": 1,
    "status_texto": "Adelante",
    "event_ts": "2025-11-12T10:30:00.000Z",
    "meta": "{\"duration_ms\":1000,\"origin\":\"websocket\"}"
  }
}
```

**Sin movimientos:**

```json
{
  "success": true,
  "movement": null,
  "message": "Sin movimientos registrados"
}
```

#### Ejecutar secuencia

```
POST /api/movements/sequence
Content-Type: application/json

{
  "device_id": 1,
  "name": "Cuadrado",
  "sequence": [
    { "command": "forward", "duration": 2000 },
    { "command": "right", "duration": 500 },
    { "command": "forward", "duration": 2000 },
    { "command": "right", "duration": 500 }
  ]
}
```

### Eventos

#### Obtener historial de eventos

```
GET /api/events/{deviceId}?limit=50
```

**Ejemplo:**

```
GET /api/events/1?limit=20
```

Respuesta:

```json
{
  "success": true,
  "events": [
    {
      "id": 100,
      "device_id": 1,
      "event_type": "movement",
      "status_clave": 1,
      "status_description": "Adelante",
      "event_ts": "2025-11-12T10:30:00.000Z",
      "meta": "{\"duration_ms\":1000}"
    }
  ]
}
```

#### Obtener estados operacionales

```
GET /api/status/operational
```

Respuesta:

```json
{
  "success": true,
  "statuses": [
    {
      "status_clave": 1,
      "status_texto": "Adelante",
      "description": "Avanza hacia adelante"
    },
    {
      "status_clave": 2,
      "status_texto": "Atrás",
      "description": "Retrocede"
    }
  ]
}
```

#### 🎯 Obtener último obstáculo registrado

```
GET /api/obstacles/last/{deviceId}
```

**Ejemplo:**

```
GET /api/obstacles/last/1
```

**Respuesta exitosa:**

```json
{
  "success": true,
  "obstacle": {
    "id": 23,
    "device_id": 1,
    "event_type": "obstacle",
    "status_clave": 1,
    "status_texto": "Adelante",
    "event_ts": "2025-11-12T10:25:00.000Z",
    "meta": "{\"distance_cm\":15,\"origin\":\"simulation\"}"
  }
}
```

**Sin obstáculos:**

```json
{
  "success": true,
  "obstacle": null,
  "message": "Sin obstáculos registrados"
}
```

### Simulación

#### Simular obstáculo (solo desarrollo)

```
POST /api/simulate/obstacle
Content-Type: application/json

{
  "device_id": 1,
  "distance_cm": 15,
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

## 🔌 WebSocket

### Conectar

```javascript
const ws = new WebSocket("ws://localhost:5500/ws");
```

### Mensajes del Cliente

#### Registrar dispositivo

```json
{
  "type": "register_device",
  "data": {
    "device_id": 1,
    "device_name": "Carrito-1"
  }
}
```

#### Enviar comando de movimiento

```json
{
  "type": "movement_command",
  "data": {
    "device_id": 1,
    "command": "forward",
    "duration_ms": 1000,
    "meta": {
      "origin": "web"
    }
  }
}
```

#### Desregistrar dispositivo

```json
{
  "type": "unregister_device",
  "data": {
    "device_id": 1
  }
}
```

#### Ping

```json
{
  "type": "ping"
}
```

### Mensajes del Servidor

#### Conexión exitosa

```json
{
  "type": "connected",
  "message": "Conectado al servidor WebSocket"
}
```

#### Registro exitoso

```json
{
  "type": "registration_success",
  "device_id": 1,
  "device_name": "Carrito-1"
}
```

#### Comando enviado (confirmación)

```json
{
  "type": "command_sent",
  "device_id": 1,
  "command": "forward",
  "status_clave": 1,
  "duration_ms": 1000,
  "meta": { "duration_ms": 1000, "origin": "websocket" },
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

#### Alerta de obstáculo

```json
{
  "type": "obstacle_alert",
  "device_id": 1,
  "status_clave": 1,
  "meta": { "distance_cm": 15 },
  "timestamp": "2025-11-12T10:30:00.000Z"
}
```

#### Error

```json
{
  "type": "error",
  "error": "Mensaje de error"
}
```

## 📦 Estructura del Proyecto

```
backendws/
├── src/
│   ├── server.js                 # Servidor principal
│   ├── db.js                     # Conexión MySQL
│   ├── commandMap.js             # Mapeo de comandos
│   ├── controllers/
│   │   ├── deviceController.js
│   │   ├── movementController.js
│   │   ├── eventsController.js
│   │   └── simulateController.js
│   ├── repositories/
│   │   ├── deviceRepository.js
│   │   ├── eventsRepository.js
│   │   └── demoRepository.js
│   ├── routes/
│   │   └── api.js
│   └── services/
│       └── websocketService.js
├── package.json
├── .env.example
└── README.md
```

## 🔧 Configuración de Firewall (Windows Server)

### Abrir puerto 5500

```powershell
New-NetFirewallRule -DisplayName "IoT Backend Port 5500" -Direction Inbound -LocalPort 5500 -Protocol TCP -Action Allow
```

### Security Group de AWS

- Agregar regla de entrada: TCP 5500 desde 0.0.0.0/0 (o tu IP específica)

## 🚀 Despliegue en Producción

### Opción 1: PM2 (Recomendado)

```powershell
npm install -g pm2
pm2 start src/server.js --name iot-backend
pm2 save
pm2 startup
```

### Opción 2: NSSM (Windows Service)

```powershell
nssm install IoTBackend "C:\Program Files\nodejs\node.exe" "C:\ruta\backendws\src\server.js"
nssm start IoTBackend
```

## 🧪 Pruebas Rápidas

### 1. Health Check

```powershell
curl http://localhost:5500/api/health
```

### 2. Listar dispositivos

```powershell
curl http://localhost:5500/api/devices
```

### 3. Obtener último movimiento

```powershell
curl http://localhost:5500/api/movements/last/1
```

### 4. Enviar comando

```powershell
curl -X POST http://localhost:5500/api/movements/send -H "Content-Type: application/json" -d "{\"device_id\":1,\"command\":\"forward\",\"duration_ms\":1000}"
```

## ❓ Troubleshooting

### Error: Cannot find module

```powershell
npm install
```

### Error: EADDRINUSE (Puerto en uso)

Cambiar puerto en `.env`:

```
PORT=5501
```

### Error de conexión a MySQL

Verificar credenciales en `.env` y que la instancia RDS permita conexiones desde tu IP.

## 📝 Notas

- Este backend usa **WebSocket puro** (librería `ws`), no Socket.IO
- Compatible con el frontend en `frontendws/`
- Todas las operaciones de DB usan los Stored Procedures ya existentes
- CORS habilitado para cualquier origen (`*`)
- Heartbeat automático cada 30 segundos para mantener conexiones WebSocket vivas
