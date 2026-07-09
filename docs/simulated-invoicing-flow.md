# Cómo funciona el flujo de facturación simulada

Notas para mí mismo (y para quien quiera meter mano en el código) sobre qué pasa exactamente
cuando se genera una factura.

## 1. Lo que hace falta tener cargado antes

- La configuración del negocio, en `/configuracion`: nombre, CUIT, condición fiscal, punto de
  venta, tipo de comprobante.
- Al menos un cliente, en `/clientes`.
- Al menos un producto o servicio activo, en `/productos`.

## 2. Armar la factura

En `/facturas/nueva`:

1. Elegís un cliente ya cargado.
2. Agregás uno o más ítems (producto/servicio + cantidad).
3. El subtotal de cada línea y el total se calculan al toque en el frontend, así podés ver una
   vista previa antes de mandar nada al servidor.
4. Podés dejar una nota opcional.
5. Revisás todo en la vista previa antes de confirmar.

## 3. Qué pasa al confirmar

Cuando confirmás, el frontend manda los datos al backend (`POST /api/invoices`). Ahí:

1. Se vuelve a validar todo con Zod — nunca confío en lo que mandó el navegador, aunque ya se
   haya validado del lado del cliente.
2. Se buscan el cliente y los productos reales en la base, y los precios/subtotales se recalculan
   del lado del servidor. Así el precio final siempre sale de la base de datos, no de lo que
   venga en el request.
3. El número de factura sale de contar cuántas facturas ya existen y sumarle uno. Es lo más
   simple que se me ocurrió para esta versión.
4. Se genera un CAE simulado de 14 dígitos y una fecha de vencimiento a 10 días
   (`generateSimulatedCae()`). Todo local, sin llamar a nada afuera.
5. La factura queda guardada con estado `authorized_simulated`.
6. El backend devuelve la factura completa y el frontend te lleva directo al detalle.

## 4. Descargar el PDF

Desde el detalle o desde el historial, `GET /api/invoices/:id/pdf` arma el PDF en el momento con
`pdfkit`, con:

- Datos del negocio y del cliente.
- El detalle de ítems (cantidad, precio, IVA, subtotal).
- El total.
- El CAE simulado y su vencimiento.
- El aviso grande: "COMPROBANTE SIMULADO SIN VALIDEZ FISCAL".

## 5. Por qué esto no es facturación real

En una integración real con ARCA, el CAE lo devuelve el servicio web WSFE después de autenticarse
con WSAA usando un certificado digital de verdad. Acá no pasa nada de eso: el "CAE" es un número
random que arma el propio servidor, sin validación externa de ningún tipo. Para esta etapa del
proyecto me alcanza con esto — probar que todo el flujo funciona (UI, base, PDF) sin tener que
meterme todavía con certificados ni arriesgar el mal uso de credenciales fiscales reales.
