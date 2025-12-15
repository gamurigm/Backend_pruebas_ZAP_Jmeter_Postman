# 📚 Sistema de Gestión de Reservas de Biblioteca (Backend)

Este proyecto implementa una API RESTful para la gestión de reservas de salas en una biblioteca universitaria. Incluye autenticación de usuarios, gestión de reservas, validaciones de negocio y un conjunto completo de pruebas (funcionales, regresión, seguridad y estrés).

## 🚀 Tecnologías Utilizadas

- **Runtime**: Node.js
- **Framework Web**: Express.js
- **Base de Datos**: MongoDB (con Mongoose)
- **Autenticación**: JWT (Json Web Token) & Bcrypt
- **Testing**: Postman, Apache JMeter, OWASP ZAP
- **Documentación**: LaTeX

## 📂 Estructura del Proyecto

```bash
l2/
├── src/
│   ├── config/         # Configuración de base de datos
│   ├── middleware/     # Middlewares (autenticación)
│   ├── models/         # Modelos Mongoose (User, Reservation)
│   └── routes/         # Rutas de la API (auth, reservations)
├── tests/              # Scripts y colecciones de prueba
│   ├── security_tests.js  # Script automatizado de seguridad
│   ├── prueba_estres.jmx  # Plan de pruebas JMeter
│   └── API_Biblioteca.postman_collection.json
├── docs/               # Documentación y reporte LaTeX
├── seed.js             # Script para poblar base de datos inicial
├── server.js           # Punto de entrada de la aplicación
└── .env                # Variables de entorno
```

## 🛠️ Instalación y Configuración

1. **Clonar el repositorio o descargar los archivos.**

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar Variables de Entorno:**
   Crea un archivo `.env` en la raíz con el siguiente contenido:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/biblioteca_reservas
   JWT_SECRET=tu_clave_secreta_super_segura
   ```

4. **Inicializar Base de Datos (Opcional):**
   Para limpiar la base de datos y crear usuarios de prueba por defecto:
   ```bash
   node seed.js
   ```
   *Usuarios creados:* `admin@test.com` / `estudiante@test.com` (Pass: `password123`)

## ▶️ Ejecución

Para iniciar el servidor en modo desarrollo:
```bash
node server.js
```
El servidor escuchará en `http://localhost:3000`.

## 🧪 Pruebas del Sistema

### 1. Pruebas Funcionales (Postman)
Importa el archivo `tests/API_Biblioteca.postman_collection.json` en Postman para probar los endpoints:
- **Auth**: Registro y Login.
- **Reservas**: CRUD completo.

### 2. Pruebas de Seguridad Automatizadas
Ejecuta el script de Node.js para verificar vulnerabilidades básicas (acceso sin token, acceso cruzado, etc.):
```bash
node tests/security_tests.js
```

### 3. Pruebas de Estrés (JMeter)
Requiere tener Apache JMeter instalado.
- **Plan de prueba**: `tests/prueba_estres.jmx`
- **Ejecución CLI**:
  ```bash
  jmeter -n -t tests/prueba_estres.jmx -l tests/resultados.jtl -e -o tests/dashboard
  ```
- **Escenario**: 100 usuarios concurrentes realizando Login + Creación de Reserva.

## 📄 Documentación

El informe técnico detallado se encuentra en la carpeta `docs/latex/`. Si tienes LaTeX instalado, puedes generar el PDF con:
```bash
cd docs/latex
pdflatex main.tex
```

---
**Autor:** Gabriel O. Murillo Medina
**Materia:** Pruebas de Software
**Periodo:** 2024-2025
