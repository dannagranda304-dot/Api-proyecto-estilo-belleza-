# Pruebas unitarias de Estilo y Belleza

En la raíz del proyecto ejecutar los comandos uno por uno.

~~~powershell
npm.cmd install
cd backend
npm.cmd install
cd ..
npm.cmd test
~~~

Vitest ejecuta las funciones y los Route Handlers del backend con el pool MySQL sustituido por dobles controlados. bcrypt y JWT se comprueban con sus implementaciones reales y una clave exclusiva de pruebas. React Testing Library y jsdom comprueban formularios, navegación, permisos visibles, CRUD reutilizable e indicadores.

Las pruebas no consultan ni modifican la base de datos real. Para la integración con MySQL usar los pasos del README principal y la colección Postman de backend. La prueba de los cinco módulos basados en CrudModule cubre su comportamiento reutilizado. No acredita reglas de negocio adicionales ni persistencia de esos módulos en MySQL.
