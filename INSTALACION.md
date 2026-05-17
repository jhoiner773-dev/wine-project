# Guía de instalación - Wine Project

# Requisitos

## Programas necesarios

### 1. Node.js
Descargar:
https://nodejs.org

Verificar:

```bash
node -v
npm -v
```

---

### 2. Git

Descargar:
https://git-scm.com/downloads

Verificar:

```bash
git --version
```

---

# Descargar el proyecto

## Opción 1 — GitHub

```bash
git clone https://github.com/jhoiner773-dev/wine-project.git
```

---

## Opción 2 — ZIP

1. Entrar al repositorio
2. Click en:
   Code
3. Click:
   Download ZIP

---

# Instalar dependencias

Entrar al proyecto:

```bash
cd wine-project
```

Instalar librerías:

```bash
npm install
```

---

# Configurar variables de entorno

Crear archivo:

```txt
.env
```

Ejemplo:

```env
PORT=3000
MONGO_URI=TU_URI
```

---

# Ejecutar aplicación

## Desarrollo

```bash
npm run dev
```

## Producción

```bash
npm start
```

---

# Posibles errores

## Error:
```txt
node_modules missing
```

Solución:

```bash
npm install
```

---

## Error:
```txt
dotenv not found
```

Solución:

```bash
npm install dotenv
```

---

# Puerto por defecto

```txt
http://localhost:3000
```