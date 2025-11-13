# 🚀 Guía de Instalación y Despliegue en EC2

## 📋 Requisitos Previos

- Instancia EC2 con Ubuntu 20.04+ o Amazon Linux 2
- Acceso SSH a la instancia
- Security Group con puerto 5500 abierto
- Base de datos RDS MySQL configurada

---

## 🔧 PASO 1: Conectar a EC2 por SSH

### Desde Windows (PowerShell):

```powershell
ssh -i "ruta\a\tu\clave.pem" ubuntu@EC2_PUBLIC_IP
```

### Desde Linux/Mac:

```bash
chmod 400 tu-clave.pem
ssh -i tu-clave.pem ubuntu@EC2_PUBLIC_IP
```

---

## 📦 PASO 2: Instalar Node.js en EC2

### Opción A: Ubuntu/Debian

```bash
# Actualizar sistema
sudo apt update
sudo apt upgrade -y

# Instalar Node.js 18.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalación
node -v    # Debe mostrar v18.x.x
npm -v     # Debe mostrar 9.x.x
```

### Opción B: Amazon Linux 2

```bash
# Actualizar sistema
sudo yum update -y

# Instalar Node.js usando nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Instalar Node.js LTS
nvm install --lts
nvm use --lts

# Verificar instalación
node -v
npm -v
```

---

## 📁 PASO 3: Subir el Código del Backend

### Opción A: Usando Git (Recomendado)

```bash
# Instalar Git si no está instalado
sudo apt install git -y  # Ubuntu
# o
sudo yum install git -y  # Amazon Linux

# Clonar tu repositorio
cd ~
git clone https://github.com/TU_USUARIO/TU_REPO.git
cd TU_REPO/backendws
```

### Opción B: Usando SCP desde tu PC

```powershell
# Desde tu PC (PowerShell), comprimir la carpeta backendws
Compress-Archive -Path "C:\Users\hannm\OneDrive\Escritorio\Proycto_IoT\backendws" -DestinationPath "backendws.zip"

# Subir a EC2
scp -i "tu-clave.pem" backendws.zip ubuntu@EC2_PUBLIC_IP:~

# Luego en EC2, descomprimir
ssh -i "tu-clave.pem" ubuntu@EC2_PUBLIC_IP
sudo apt install unzip -y
unzip backendws.zip
cd backendws
```

### Opción C: Crear manualmente (si el proyecto es pequeño)

```bash
# Crear estructura de carpetas
mkdir -p ~/iot-backend/src/{controllers,services,repositories,routes}
cd ~/iot-backend

# Luego copiar archivo por archivo usando nano o vim
nano package.json
# Pegar el contenido y guardar (Ctrl+X, Y, Enter)
```

---

## ⚙️ PASO 4: Configurar Variables de Entorno

```bash
# Navegar a la carpeta del backend
cd ~/backendws  # o la ruta donde esté tu proyecto

# Crear archivo .env desde el ejemplo
cp .env.example .env

# Editar el archivo .env
nano .env
```

**Contenido del archivo .env:**

```bash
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
```

**Guardar y salir:**

- Presiona `Ctrl + X`
- Presiona `Y` para confirmar
- Presiona `Enter`

---

## 📦 PASO 5: Instalar Dependencias

```bash
# Asegúrate de estar en la carpeta backendws
cd ~/backendws

# Instalar todas las dependencias
npm install

# Deberías ver algo como:
# added 150 packages...
```

**Dependencias que se instalarán:**

- express (servidor web)
- ws (WebSocket nativo)
- mysql2 (cliente MySQL)
- cors (manejo de CORS)
- dotenv (variables de entorno)

---

## 🧪 PASO 6: Probar el Backend Localmente

```bash
# Ejecutar el backend
node src/server.js

# Deberías ver:
# ╔══════════════════════════════════════════════════════════════╗
# ║  🚀 IoT Car Control Backend - WebSocket Puro + Node.js      ║
# ╚══════════════════════════════════════════════════════════════╝
#
#   🌐 HTTP Server: http://0.0.0.0:5500
#   🔌 WebSocket:   ws://0.0.0.0:5500/ws
#   📡 API REST:    http://0.0.0.0:5500/api
#
#   Estado: ✅ Servidor corriendo
```

**Probar desde otra terminal SSH:**

```bash
# Abrir otra conexión SSH y probar
curl http://localhost:5500/api/health

# Deberías recibir:
# {"status":"ok","timestamp":"...","database":"connected"}
```

**Si funciona localmente, presiona `Ctrl+C` para detener y continuar al siguiente paso.**

---

## 🔄 PASO 7: Instalar PM2 (Process Manager)

PM2 mantiene tu aplicación corriendo 24/7 y la reinicia si falla.

```bash
# Instalar PM2 globalmente
sudo npm install -g pm2

# Verificar instalación
pm2 -v
```

---

## 🚀 PASO 8: Iniciar Backend con PM2

```bash
# Navegar a la carpeta del backend
cd ~/backendws

# Iniciar con PM2
pm2 start src/server.js --name iot-backend

# Deberías ver:
# ┌─────┬──────────────┬─────────────┬─────────┬─────────┬──────────┐
# │ id  │ name         │ mode        │ ↺       │ status  │ cpu      │
# ├─────┼──────────────┼─────────────┼─────────┼─────────┼──────────┤
# │ 0   │ iot-backend  │ fork        │ 0       │ online  │ 0%       │
# └─────┴──────────────┴─────────────┴─────────┴─────────┴──────────┘
```

**Comandos útiles de PM2:**

```bash
# Ver estado
pm2 status

# Ver logs en tiempo real
pm2 logs iot-backend

# Ver logs de errores
pm2 logs iot-backend --err

# Ver solo las últimas 100 líneas
pm2 logs iot-backend --lines 100

# Reiniciar
pm2 restart iot-backend

# Detener
pm2 stop iot-backend

# Eliminar del PM2
pm2 delete iot-backend

# Ver métricas en tiempo real (CPU, RAM, etc)
pm2 monit
```

---

## 🔐 PASO 9: Configurar PM2 para Inicio Automático

Esto hace que tu backend se inicie automáticamente si se reinicia el servidor EC2.

```bash
# Guardar la configuración actual de PM2
pm2 save

# Generar script de inicio automático
pm2 startup

# Esto mostrará un comando que debes ejecutar, algo como:
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u ubuntu --hp /home/ubuntu

# Copia y ejecuta ese comando completo
```

**Ahora tu backend se iniciará automáticamente cuando EC2 se reinicie.**

---

## 🔓 PASO 10: Configurar Security Group

Ve a la consola de AWS EC2:

1. **EC2 Dashboard** → **Security Groups**
2. Selecciona el Security Group de tu instancia
3. **Inbound Rules** → **Edit inbound rules**
4. **Add Rule**:
   - **Type**: Custom TCP
   - **Port Range**: 5500
   - **Source**: Anywhere-IPv4 (0.0.0.0/0)
   - **Description**: IoT Car Control Backend
5. **Save rules**

---

## ✅ PASO 11: Verificar que Todo Funciona

### Desde tu PC (PowerShell):

```powershell
# Reemplaza EC2_PUBLIC_IP con tu IP real
$IP = "54.123.45.67"  # Tu IP de EC2

# Probar API REST
curl "http://$IP:5500/api/health"

# Deberías ver:
# {"status":"ok","timestamp":"...","database":"connected"}

# Probar listar dispositivos
curl "http://$IP:5500/api/devices"

# Probar enviar comando
curl -Method POST -Uri "http://$IP:5500/api/movements/send" `
  -ContentType "application/json" `
  -Body '{"deviceId":1,"command":"forward","duration":2000}'
```

### Probar WebSocket con wscat:

```bash
# Instalar wscat (solo una vez)
npm install -g wscat

# Conectar al WebSocket
wscat -c ws://TU_IP_EC2:5500/ws

# Una vez conectado, enviar:
{"type":"register_device","deviceId":1}

# Luego enviar un comando:
{"type":"movement_command","deviceId":1,"command":"forward","duration":2000}

# Deberías recibir respuestas del servidor
```

---

## 🔍 PASO 12: Monitoreo y Logs

### Ver logs en tiempo real:

```bash
# Todos los logs
pm2 logs

# Solo logs de iot-backend
pm2 logs iot-backend

# Solo errores
pm2 logs iot-backend --err

# Limpiar logs antiguos
pm2 flush
```

### Ver métricas:

```bash
# Dashboard de métricas
pm2 monit

# Estado resumido
pm2 status

# Información detallada
pm2 show iot-backend
```

### Ubicación de logs:

```bash
# Los logs se guardan en:
~/.pm2/logs/

# Ver logs manualmente:
cat ~/.pm2/logs/iot-backend-out.log
cat ~/.pm2/logs/iot-backend-error.log
```

---

## 🐛 Solución de Problemas

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
cd ~/backendws
rm -rf node_modules package-lock.json
npm install
pm2 restart iot-backend
```

### Error: "EADDRINUSE" (puerto ocupado)

```bash
# Ver qué está usando el puerto 5500
sudo lsof -i :5500

# Matar el proceso
sudo kill -9 PID_DEL_PROCESO

# O cambiar el puerto en .env
nano .env
# Cambiar PORT=5500 a PORT=5501
pm2 restart iot-backend
```

### Error: "Cannot connect to database"

```bash
# Verificar que puedes conectarte a RDS
mysql -h instance-iot.cjsq62eqm24v.us-east-1.rds.amazonaws.com -u admin -p

# Si no funciona, verifica:
# 1. Security Group de RDS permite conexiones desde EC2
# 2. Credenciales en .env son correctas
# 3. Base de datos existe
```

### Backend se detiene solo

```bash
# Ver logs de errores
pm2 logs iot-backend --err

# Aumentar memoria disponible (si es t2.micro)
pm2 restart iot-backend --max-memory-restart 300M

# Ver consumo de recursos
pm2 monit
```

### No puedo conectarme desde fuera de EC2

```bash
# Verificar que el backend escucha en 0.0.0.0
cat .env | grep HOST
# Debe decir: HOST=0.0.0.0

# Verificar puerto abierto en firewall
sudo ufw status
# Si está activo, agregar regla:
sudo ufw allow 5500

# Verificar Security Group en AWS
# Debe tener puerto 5500 abierto para 0.0.0.0/0
```

---

## 🔄 Actualizar el Backend

Cuando hagas cambios en el código:

### Si usas Git:

```bash
cd ~/backendws
git pull origin master
npm install  # Por si hay nuevas dependencias
pm2 restart iot-backend
```

### Si subes archivos manualmente:

```bash
# Desde tu PC, subir archivos actualizados
scp -i "tu-clave.pem" -r backendws/* ubuntu@EC2_PUBLIC_IP:~/backendws/

# En EC2, reiniciar
pm2 restart iot-backend
```

---

## 📊 Comandos de Mantenimiento Diario

```bash
# Ver estado rápido
pm2 status

# Ver últimos logs
pm2 logs iot-backend --lines 50

# Ver métricas de rendimiento
pm2 monit

# Reiniciar si hay problemas
pm2 restart iot-backend

# Limpiar logs antiguos
pm2 flush

# Actualizar PM2
npm install -g pm2@latest
pm2 update
```

---

## 🎯 Checklist Final

- [ ] Node.js instalado y funcionando (`node -v`)
- [ ] Código del backend en EC2
- [ ] Archivo `.env` configurado con credenciales correctas
- [ ] Dependencias instaladas (`npm install`)
- [ ] Backend funciona localmente (`node src/server.js`)
- [ ] PM2 instalado (`pm2 -v`)
- [ ] Backend iniciado con PM2 (`pm2 start src/server.js --name iot-backend`)
- [ ] PM2 configurado para inicio automático (`pm2 startup` y `pm2 save`)
- [ ] Security Group con puerto 5500 abierto
- [ ] API REST responde desde internet (`curl http://IP:5500/api/health`)
- [ ] WebSocket acepta conexiones (`wscat -c ws://IP:5500/ws`)
- [ ] Base de datos RDS conectada correctamente
- [ ] Logs muestran actividad sin errores (`pm2 logs`)

---

## 🎓 Tips Adicionales

### Mejorar Seguridad:

```bash
# Crear usuario sin privilegios para correr el backend
sudo useradd -m -s /bin/bash iotapp
sudo su - iotapp

# Instalar nvm y node como ese usuario
# Clonar repo y configurar backend
# Iniciar con PM2 como ese usuario
```

### Usar dominio en lugar de IP:

1. Registra un dominio (ej: myiotcar.com)
2. Crea un registro A apuntando a tu IP de EC2
3. Actualiza el frontend con el dominio:
   ```javascript
   API_URL: "http://myiotcar.com:5500/api";
   WS_URL: "ws://myiotcar.com:5500/ws";
   ```

### Agregar SSL/TLS (HTTPS y WSS):

```bash
# Instalar Nginx como proxy reverso
sudo apt install nginx

# Configurar Let's Encrypt para certificado SSL
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d myiotcar.com

# Configurar Nginx para proxy a puerto 5500
# Esto te dará https:// y wss://
```

### Backup automático:

```bash
# Crear script de backup
nano ~/backup.sh

#!/bin/bash
tar -czf ~/backups/backend-$(date +%Y%m%d).tar.gz ~/backendws
# Mantener solo últimos 7 días
find ~/backups -name "backend-*.tar.gz" -mtime +7 -delete

# Hacer ejecutable
chmod +x ~/backup.sh

# Agregar a crontab (diario a las 2am)
crontab -e
0 2 * * * ~/backup.sh
```

---

## 📞 Soporte

Si tienes problemas:

1. Revisa los logs: `pm2 logs iot-backend --err`
2. Verifica la base de datos: `mysql -h HOST -u admin -p`
3. Prueba localmente: `curl http://localhost:5500/api/health`
4. Verifica Security Groups en AWS
5. Revisa el archivo `.env`

---

**¡Tu backend ya está corriendo en producción! 🎉**
