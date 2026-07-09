# Roadmap

Acá anoto para dónde quiero llevar el proyecto después de esta primera versión. No es una promesa
con fechas, más bien la lista de "lo que tiene sentido hacer después" a medida que voy aprendiendo.

## v0.1 (esta versión)

Lo que ya está andando:

- CRUD de clientes y de productos/servicios.
- Creación de facturas simuladas, con cálculo de totales.
- Generación de un CAE simulado (un número random, sin llamar a nada externo).
- PDF de la factura, con el aviso bien visible de que es simulada.
- Dashboard con algunas métricas básicas.
- Configuración del negocio (nombre, CUIT como texto, condición fiscal, punto de venta, tipo de comprobante).

Todo corre con `SIMULATED_MODE=true`. No hay ninguna conexión real a ARCA, ni la va a haber hasta
que esté seguro de manejar bien las credenciales.

## v0.2 (lo próximo que quiero probar)

- Login básico, un solo usuario, nada elaborado todavía.
- Poder editar una factura antes de "autorizarla" (ahora mismo queda fija apenas se crea).
- Exportar el historial a CSV.
- Buscador y filtros en el historial (por cliente, fecha, estado).
- Notas de crédito simuladas.

## v0.3 (más adelante)

- Migrar de SQLite a PostgreSQL, para tener la opción de algo más robusto.
- Roles de usuario (admin / solo lectura).
- Alguna pantalla de reportes: ventas por mes, qué se factura más.

## La integración real con ARCA (bastante más adelante)

Esto lo dejo para cuando tenga más experiencia con seguridad y manejo de credenciales, porque
no lo quiero apurar. Cuando llegue el momento, va a implicar como mínimo:

- Autenticación real contra WSAA y autorización contra WSFE, usando certificados que cada usuario
  aporte por su cuenta — nunca guardados en el repositorio.
- Un manejo serio de esas credenciales (variables de entorno del servidor, algún gestor de
  secretos, no archivos sueltos dando vueltas).
- Separar bien homologación de producción antes de tocar facturación real.

Todavía no llegué ahí, y prefiero no simular que sí antes de tenerlo bien resuelto.
