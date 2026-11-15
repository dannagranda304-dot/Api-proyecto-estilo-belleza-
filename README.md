# Estilo y Belleza — Componentes frontend con React

**Evidencia:** GA7-220501096-AA4-EV03 — Componente frontend del proyecto formativo y proyectos de clase (listas de chequeo).  
**Programa:** Análisis y Desarrollo de Software (ADSO) — SENA.  
**Integrantes:** Carmenza Fonseca Fuentes y Danna Saray Granda Jiménez.  
**Modalidad:** Grupal.

## Descripción

Estilo y Belleza es un prototipo de interfaz web para apoyar la administración de una peluquería. En esta evidencia codificamos con React los componentes que describimos en la evidencia anterior **GA7-220501096-AA4-EV02**. Buscamos que la navegación sea clara y que los formularios y las tablas permitan practicar las tareas principales del negocio.

El proyecto funciona **sin backend ni base de datos**. Los datos iniciales son ejemplos ficticios; los cambios se conservan en el almacenamiento local del navegador (`localStorage`). Esto sirve para demostrar las interacciones del frontend, pero no sustituye una base de datos real. El inicio de sesión es **simulado**, no ofrece seguridad para un sistema de producción.

## Componentes descritos y codificados

| Componente | Archivo / implementación | Función |
| --- | --- | --- |
| 1. Header | `src/components/Layout.jsx` | Muestra nombre del sistema, administrador y cierre de sesión. |
| 2. Sidebar | `src/components/Layout.jsx` | Permite navegar entre los módulos. |
| 3. Dashboard | `src/components/Modules.jsx` | Muestra indicadores y próximas citas. |
| 4. Login | `src/components/Layout.jsx` | Permite registrarse e iniciar sesión con una cuenta local o con el usuario de prueba. |
| 5. Clientes | `src/components/Modules.jsx` | Lista, busca, edita y elimina clientes. |
| 6. Formulario de clientes | `src/components/Modules.jsx` | Permite registrar y modificar datos de clientes. |
| 7. Empleados | `src/App.jsx` y `CrudModule` | Permite registrar, consultar, editar y eliminar empleados. |
| 8. Servicios | `src/App.jsx` y `CrudModule` | Gestiona servicios, descripción, precios y duración. |
| 9. Citas | `src/App.jsx` y `CrudModule` | Programa citas y actualiza su estado. |
| 10. Productos e inventario | `src/App.jsx` y `CrudModule` | Administra productos, cantidades y precios. |
| 11. Ventas y pagos | `src/App.jsx` y `CrudModule` | Registra ventas y métodos de pago. |
| 12. Reportes y consultas | `src/components/Modules.jsx` | Muestra indicadores, servicios solicitados y productos con pocas existencias. |

`CrudModule` y `DataTable` son componentes auxiliares reutilizables. Se emplean **props**, **useState**, **useEffect**, eventos y renderizado condicional.

## Tecnologías

- React y JSX para los componentes.
- JavaScript para las interacciones.
- CSS para los estilos y la adaptación a diferentes tamaños de pantalla.
- Vite para ejecutar el proyecto durante el desarrollo.
- `localStorage` para guardar datos de demostración en el navegador.

## Requisitos para ejecutar

Instalar Node.js (versión LTS recomendada) y npm.

```bash
npm install
npm run dev
```

Abrir en el navegador la dirección local que muestre Vite, generalmente **http://localhost:5173/**.

En PowerShell, si el sistema bloquea `npm.ps1`, utilizar:

```powershell
npm.cmd install
npm.cmd run dev
```

## Acceso y registro

- **Usuario:** `admin`
- **Contraseña:** `Admin2026*`

Para probar el registro, selecciona **Registrarse**, completa los campos y pulsa **Crear cuenta**. Después, inicia sesión con el correo y la contraseña que registraste en ese mismo navegador. Tanto el registro como el acceso funcionan localmente.

## Lista de chequeo para verificar el funcionamiento

- [ ] La opción **Registrarse** permite crear una cuenta e iniciar sesión con ella en el mismo navegador.
- [ ] **Iniciar sesión** acepta las credenciales de prueba y muestra un error si son incorrectas.
- [ ] El Header muestra el nombre del sistema y permite cerrar sesión.
- [ ] El Sidebar permite cambiar entre módulos.
- [ ] El Dashboard muestra indicadores y próximas citas.
- [ ] El módulo Clientes permite registrar, buscar, editar y eliminar clientes.
- [ ] El formulario de clientes valida campos obligatorios.
- [ ] El módulo Empleados permite administrar registros.
- [ ] El módulo Servicios permite administrar precios y duración.
- [ ] El módulo Citas permite crear citas y cambiar su estado.
- [ ] El módulo Productos permite consultar y actualizar existencias.
- [ ] El módulo Ventas y pagos permite registrar operaciones.
- [ ] El módulo Reportes muestra información calculada a partir de los datos de demostración.
- [ ] Los cambios siguen disponibles después de actualizar la página en el mismo navegador.
- [ ] La aplicación funciona sin conexión a un backend.

## Observaciones

El objetivo de esta evidencia es construir y demostrar el frontend. Para una etapa posterior se podría integrar un backend, autenticación segura y una base de datos. Las cifras y registros incluidos en esta versión son ficticios y se utilizan con fines académicos.


## Identidad visual y continuidad del proyecto

Esta versión de la evidencia AA4-EV03 retoma las pantallas HTML y CSS que el equipo había elaborado en el proyecto original **EstiloBelleza**, conserva su logotipo de peluquería (`public/logo-original.png`) y organiza las interfaces como componentes de React. El diseño visual fue renovado con tonos ciruela, rosa empolvado y detalles cálidos.

**Alcance académico:** los registros de prueba se almacenan localmente en el navegador con `localStorage`. El inicio de sesión es demostrativo y **no ofrece autenticación segura ni acceso a una base de datos**. No ingresar información real de clientes.

## Almacenamiento de las cuentas

Los usuarios se guardan en `localStorage` y la sesión en `sessionStorage`. La contraseña se transforma mediante SHA-256 antes de guardarla, pero **esto no constituye autenticación segura**: no existe backend, control de acceso real ni protección frente a manipulación del almacenamiento local. No utilizar contraseñas personales ni datos reales.
