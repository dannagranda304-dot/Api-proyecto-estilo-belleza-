# Estilo y Belleza — React y backend con Next.js

Proyecto formativo de Análisis y Desarrollo de Software — SENA.  
Integrantes del trabajo previo: Carmenza Fonseca Fuentes y Danna Saray Granda Jiménez.

## Qué implementamos

Aplicamos los ocho pasos de la guía de backend al sistema de gestión de peluquería Estilo y Belleza. El frontend React se ejecuta con Vite y consume una API de Next.js mediante el proxy /api. La API utiliza MySQL para las cuentas, bcrypt para sus contraseñas y JWT para autenticar las peticiones.

La carpeta backend contiene el proyecto Next.js en JavaScript con App Router. La raíz contiene el frontend React. La pantalla **Usuarios** permite consultar las cuentas, editar nombres y eliminar cuentas según los permisos de la guía.

## Alcance de esta entrega

Registro, acceso, consulta de sesión y CRUD de usuarios utilizan la API y MySQL. Clientes, empleados, servicios, citas, inventario, ventas y reportes conservan el almacenamiento local de la etapa frontend. Sus registros iniciales son ficticios. Los usuarios registrados en la versión anterior del navegador deben registrarse de nuevo para crear su cuenta en MySQL.

El acceso ahora utiliza **correo electrónico y contraseña**. La cuenta fija admin / Admin2026* de la etapa frontend se sustituyó por cuentas registradas en MySQL.

## 1. Requisitos

- Node.js 20.9 o superior. Se recomienda una versión LTS vigente.
- npm y Visual Studio Code.
- MySQL en ejecución, por ejemplo mediante XAMPP o Laragon.
- Postman o Thunder Client para las pruebas HTTP.

Los archivos de la guía ya están implementados en backend. Puedes instalar directamente las dependencias.

## 2. Instalar los dos proyectos

Abre esta carpeta en VS Code. Confirma que se ven package.json, src y backend. En una terminal PowerShell ejecuta los comandos uno por uno.

~~~powershell
npm.cmd install
cd backend
npm.cmd install
~~~

## 3. Crear la base de datos

Inicia MySQL. Abre phpMyAdmin, selecciona **Importar** y carga **backend/sql/schema.sql**. También puedes abrir ese archivo, copiar su contenido y ejecutarlo en la pestaña SQL o en MySQL Workbench.

El script crea la base estilo_belleza y la tabla usuarios. El correo tiene un índice único y el rol predeterminado es usuario.

## 4. Configurar el backend

En la terminal ubicada dentro de backend ejecuta una sola vez.

~~~powershell
Copy-Item .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
~~~

Copia el texto aleatorio que imprime Node y pégalo después de JWT_SECRET= en backend/.env.local. Revisa también los datos de conexión.

~~~dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=estilo_belleza
JWT_SECRET=PEGA_AQUI_LA_CLAVE_ALEATORIA
JWT_EXPIRES_IN=1h
~~~

Con XAMPP, root suele tener contraseña vacía. Si configuraste otra, utiliza tus datos. Guarda el archivo. Reinicia el backend cuando cambies estas variables. .env.local está excluido de Git.

## 5. Encender la API y el frontend

Primera terminal, dentro de backend.

~~~powershell
npm.cmd run dev
~~~

La API debe abrir en **http://localhost:3000**. Si ese puerto está ocupado, detén el otro proceso antes de arrancar la API para que el proxy del frontend encuentre este backend.

Comprueba estas direcciones en el navegador.

- http://localhost:3000/api/health debe devolver ok y una fecha.
- http://localhost:3000/api/db-test debe devolver resultado con suma igual a 3.

Abre una segunda terminal situada en la raíz del proyecto. Si la terminal está dentro de backend, ejecuta cd .. antes del siguiente comando.

~~~powershell
npm.cmd run dev
~~~

Abre la dirección **Local** que muestre Vite, normalmente **http://localhost:5173**. Mantén abiertas ambas terminales y MySQL.

## 6. Probar desde Estilo y Belleza

1. Selecciona **Registrarse**, escribe nombre, correo y contraseña y confirma la contraseña.
2. La contraseña debe tener al menos seis caracteres. El servidor admite hasta 72 bytes por el límite de bcrypt.
3. Cuando aparezca el mensaje de registro exitoso, entra con ese correo y contraseña.
4. Abre **Usuarios** en el menú. Verás las cuentas creadas en MySQL.
5. Edita tu nombre. La cabecera se actualiza al guardar.
6. Cierra sesión y vuelve a ingresar para verificar la cuenta.
7. Registrar de nuevo un correo existente muestra un error. Una contraseña incorrecta impide entrar.

Para reproducir los ejemplos de la guía en una base recién creada puedes registrar estas cuentas académicas.

| Nombre | Correo | Contraseña |
| --- | --- | --- |
| Ana | ana@correo.com | 123456 |
| Luis | luis@correo.com | 123456 |

Estas cuentas se crean al registrarlas. El SQL de instalación crea la estructura vacía.

## 7. Rutas y pruebas de la guía

Puedes importar **backend/pruebas.postman_collection.json** en Postman y ejecutar sus 13 solicitudes en orden con Collection Runner. La colección genera correos únicos para cada ejecución, guarda los identificadores y el token automáticamente y comprueba los códigos HTTP. Crea dos cuentas académicas nuevas cada vez que se ejecuta.


En Postman o Thunder Client, elige **Body → JSON** para los POST y PUT. La URL base es http://localhost:3000.

Registro de Ana.

~~~json
{"nombre":"Ana","email":"ana@correo.com","password":"123456"}
~~~

Registro de Luis.

~~~json
{"nombre":"Luis","email":"luis@correo.com","password":"123456"}
~~~

Login de Ana.

~~~json
{"email":"ana@correo.com","password":"123456"}
~~~

Copia token de la respuesta del login. En las rutas protegidas selecciona **Auth → Bearer Token** y pega el token. También puedes utilizar el encabezado Authorization con el valor Bearer TU_TOKEN.

Usa los identificadores reales devueltos al registrar a Ana y Luis. En una tabla recién creada suelen ser 1 y 2, pero pueden cambiar.

| Prueba | Petición | Resultado esperado |
| --- | --- | --- |
| 1 | GET /api/health | 200, API activa |
| 2 | GET /api/db-test | 200, suma igual a 3 |
| 3 | POST /api/auth/register con Ana | 201 |
| 4 | Repetir registro de Ana | 409 |
| 5 | POST /api/auth/register con Luis | 201 |
| 6 | POST /api/auth/login con clave incorrecta | 401 |
| 7 | POST /api/auth/login correcto | 200 y token |
| 8 | GET /api/auth/me sin token | 401 |
| 9 | GET /api/auth/me con token | 200, datos de Ana |
| 10 | GET /api/usuarios con token | 200, lista de cuentas |
| 11 | PUT /api/usuarios/ID_ANA con nombre actualizado | 200 |
| 12 | DELETE /api/usuarios/ID_LUIS con token de Ana | 403 |
| 13 | GET /api/usuarios/99999999 con token | 404 si ese ID no existe |

Cuerpo para actualizar el nombre.

~~~json
{"nombre":"Ana María"}
~~~

También están implementados.

- POST /api/health devuelve el JSON enviado, con código 201.
- GET /api/usuarios/ID consulta una cuenta existente con código 200.
- PUT y DELETE sin token devuelven 401.
- Un token alterado o vencido devuelve 401.
- Un JSON mal formado o campos inválidos devuelven 400.
- Las respuestas de usuarios excluyen contraseñas y hashes.

Para probar un administrador, ejecuta en phpMyAdmin después de registrar a Ana.

~~~sql
USE estilo_belleza;
UPDATE usuarios SET rol = 'admin' WHERE email = 'ana@correo.com';
~~~

Cierra sesión y vuelve a ingresar con Ana. Ahora puede modificar y eliminar otras cuentas desde la pantalla Usuarios o con la API. Eliminar a Luis debe devolver 200. La API vuelve a consultar en MySQL la existencia y el rol actual de quien realiza cada petición. Las cuentas eliminadas pierden acceso a las rutas protegidas.

Un usuario puede consultar la lista y los detalles de las cuentas autenticándose, como en el código de la guía. Solo puede modificar y eliminar su propia cuenta. Un administrador puede gestionar todas. Los retos opcionales al final de la guía, como crear el CRUD de productos en MySQL, se plantean para una etapa posterior.

## 8. Compilar y verificar

Frontend, desde la raíz.

~~~powershell
npm.cmd run build
npm.cmd run preview
~~~

Para probar la vista previa con la API, mantén el backend encendido.

Backend, desde backend.

~~~powershell
npm.cmd run build
npm.cmd start
~~~

Detén el backend de desarrollo antes de ejecutar start para liberar el puerto 3000. Verifica el registro, acceso y las trece pruebas anteriores.

## Estructura principal

- src/App.jsx conserva la navegación y comprueba la sesión con /api/auth/me.
- src/components/Layout.jsx contiene Header, Sidebar y los formularios conectados a la API.
- src/components/Modules.jsx contiene los componentes del salón.
- src/components/Usuarios.jsx contiene la gestión de cuentas.
- src/api.js adjunta el token y maneja sesiones rechazadas.
- vite.config.js dirige /api al backend.
- backend/src/lib/db.js mantiene el pool MySQL.
- backend/src/lib/auth.js implementa bcrypt, JWT y autorización.
- backend/src/lib/http.js centraliza validaciones y errores.
- backend/src/app/api/ contiene los Route Handlers.
- backend/sql/schema.sql crea la base y la tabla.
- backend/.env.example muestra las variables necesarias.

## Componentes descritos y codificados

| Componente | Archivo / implementación | Función |
| --- | --- | --- |
| 1. Header | `src/components/Layout.jsx` | Muestra nombre del sistema, administrador y cierre de sesión. |
| 2. Sidebar | `src/components/Layout.jsx` | Permite navegar entre los módulos. |
| 3. Dashboard | `src/components/Modules.jsx` | Muestra indicadores y próximas citas. |
| 4. Login | `src/components/Layout.jsx` | Registra e inicia sesión mediante la API y recibe un token JWT. |
| 5. Clientes | `src/components/Modules.jsx` | Lista, busca, edita y elimina clientes. |
| 6. Formulario de clientes | `src/components/Modules.jsx` | Permite registrar y modificar datos de clientes. |
| 7. Empleados | `src/App.jsx` y `CrudModule` | Permite registrar, consultar, editar y eliminar empleados. |
| 8. Servicios | `src/App.jsx` y `CrudModule` | Gestiona servicios, descripción, precios y duración. |
| 9. Citas | `src/App.jsx` y `CrudModule` | Programa citas y actualiza su estado. |
| 10. Productos e inventario | `src/App.jsx` y `CrudModule` | Administra productos, cantidades y precios. |
| 11. Ventas y pagos | `src/App.jsx` y `CrudModule` | Registra ventas y métodos de pago. |
| 12. Reportes y consultas | `src/components/Modules.jsx` | Muestra indicadores, servicios solicitados y productos con pocas existencias. |

`CrudModule` y `DataTable` son componentes auxiliares reutilizables. Se emplean **props**, **useState**, **useEffect**, eventos y renderizado condicional.


## Sesión y datos

El token se guarda en sessionStorage y se envía como Bearer. Cerrar sesión lo borra del navegador. La aplicación verifica la cuenta al cargar y periódicamente mientras está abierta. Las rutas protegidas verifican la firma, el vencimiento y la cuenta en cada petición. El token emitido conserva su validez hasta vencer, aunque se cierre la sesión en el navegador.

Las contraseñas se transforman con bcrypt y costo 10. Los JWT incluyen identificador, correo y rol, además de sus fechas. Las respuestas de la API muestran únicamente los campos públicos de las cuentas.

## Errores frecuentes

| Mensaje o situación | Qué revisar |
| --- | --- |
| No se encuentra package.json | Abrir la carpeta raíz o backend, según el comando |
| Error de conexión con MySQL | Iniciar MySQL y revisar host, puerto, usuario y contraseña |
| Base desconocida o tabla inexistente | Importar backend/sql/schema.sql |
| Error al generar el token | Completar JWT_SECRET y reiniciar el backend |
| 401 en ruta protegida | Iniciar sesión y enviar el token vigente |
| 403 al editar o eliminar | Revisar que sea la cuenta propia o un administrador |
| 502 o respuesta no JSON en el frontend | Encender el backend en el puerto 3000 |
| npm.ps1 bloqueado en Windows | Usar npm.cmd como en estas instrucciones |

## GitHub

Incluye el frontend, la carpeta backend, ambos package-lock.json, el SQL y el README. .gitignore excluye dependencias, compilaciones y las variables privadas. Al actualizar el repositorio conserva su carpeta .git y copia aquí el contenido del proyecto.

## Verificación realizada

El frontend y el backend compilaron correctamente. Se ejecutaron las 13 pruebas de la guía y se ampliaron a 35 peticiones HTTP, además de comprobar el hash bcrypt y dos registros simultáneos del mismo correo. Las pruebas utilizaron MariaDB 11.8, compatible con el protocolo MySQL y habitual en entornos como XAMPP.

La ejecución manual en el equipo local verificó registro, login, edición, eliminación y permisos. Las pruebas automatizadas de componentes se ejecutan con React Testing Library y jsdom.

## Pruebas unitarias de la evidencia GA8

Esta versión incorpora 65 pruebas unitarias en seis archivos. Para reproducirlas, instalar las dependencias de la raíz y de backend y ejecutar npm.cmd test desde la raíz. La configuración y el detalle de aislamiento están en tests/README.md.

Los resultados de ejecución se conservan en tests/resultados.txt y tests/resultados.json. Las compilaciones verificadas se registran en tests/compilacion-frontend.txt y tests/compilacion-backend.txt. Los dobles de la base y de la API permiten comprobar unidades sin modificar cuentas reales. La integración con MySQL y los permisos se comprobaron adicionalmente desde la interfaz y PowerShell.
