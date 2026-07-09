# Seguridad

Algunas notas sobre las decisiones de seguridad que tomé en esta versión, más que nada para dejar
por escrito por qué está armado así.

## El modo simulado es obligatorio, no opcional

El backend chequea al arrancar que `SIMULATED_MODE` esté en `true`. Si no lo está, ni siquiera
levanta el servidor. Lo hice a propósito: no quiero que a nadie (ni a mí mismo en el futuro) se le
ocurra usar esta versión como si estuviera lista para facturar de verdad, porque no lo está.

## Qué NO tiene este proyecto

- No hay certificados digitales (`.pem`, `.key`, `.crt`, `.p12`) en ningún lado.
- No hay integración con WSAA ni WSFE de ARCA.
- No hay ningún CUIT real cargado por defecto — el campo CUIT en configuración es texto libre,
  no se valida contra nada.
- No hay tokens, api keys ni credenciales fiscales.
- No sale ninguna llamada de red hacia servicios de ARCA o AFIP.

## Cómo se arma el CAE simulado

Es un número aleatorio de 14 dígitos, generado localmente en
`backend/src/lib/simulatedCae.ts`. No tiene relación ninguna con un CAE real, es solo para que
el flujo se sienta completo. Cada PDF que se genera muestra bien grande:

> COMPROBANTE SIMULADO SIN VALIDEZ FISCAL

## .gitignore

Dejé afuera del control de versiones:

- las variables de entorno (`.env`)
- la base de datos local (`dev.db`)
- certificados y claves privadas, por si en algún momento se llegan a usar
- carpetas de build y de dependencias

## .env.example

`backend/.env.example` documenta qué variables hacen falta, sin ningún valor real adentro. Cada
uno arma su propio `.env` a partir de ese archivo.

## Si en algún momento agrego la integración real

Cuando llegue ese momento (lo tengo anotado en el roadmap, pero no antes de sentirme cómodo con
el tema), como mínimo voy a tener que:

1. No subir nunca certificados ni claves privadas al repo, bajo ningún concepto.
2. Usar algún gestor de secretos en vez de tener archivos sueltos con credenciales.
3. Separar bien el ambiente de homologación del de producción.
4. Loguear y auditar cada autorización real que se pida.
5. Revisar en serio los permisos de acceso a la base, porque ahí sí va a haber datos fiscales reales.
