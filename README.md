# arca-invoice

Una app de facturación **100% simulada** para Argentina. Cargás clientes, productos y servicios,
generás facturas con un CAE falso, las descargás en PDF y ves el historial completo — todo sin
tocar nunca los servidores reales de ARCA.

Es un proyecto personal para practicar full-stack (React + Node + Prisma) usando un caso real que
me interesa: la facturación electrónica argentina. Todavía estoy aprendiendo, así que si ves algo
que se puede mejorar, son bienvenidas las sugerencias.

![Dashboard de arca-invoice-lab](./docs/screenshots/dashboard.png)

## ⚠️ versión 0.1 | Es solo simulación, ojo con eso

Esta versión **no** se conecta a ARCA de ninguna forma. No hay autenticación WSAA ni autorización
WSFE reales. El CAE que se genera es un número aleatorio armado localmente, y cada PDF que se
descarga muestra bien grande:

> COMPROBANTE SIMULADO SIN VALIDEZ FISCAL

La idea de esta primera versión es tener el flujo completo andando — frontend, backend, base de
datos, generación de PDF — sin meterme todavía con certificados ni credenciales fiscales de
verdad. Ese salto (conectar con ARCA en serio) lo dejo para más adelante, cuando tenga más rodaje.
Más detalle en [`docs/security.md`](./docs/security.md) y
[`docs/simulated-invoicing-flow.md`](./docs/simulated-invoicing-flow.md).

## Capturas

| Clientes                                     | Historial                                      |
| -------------------------------------------- | ---------------------------------------------- |
| ![clientes](./docs/screenshots/clientes.png) | ![historial](./docs/screenshots/historial.png) |

| Productos                                      | Detalle de factura                                            |
| ---------------------------------------------- | ------------------------------------------------------------- |
| ![productos](./docs/screenshots/productos.png) | ![detalle de factura](./docs/screenshots/detalle-factura.png) |

## Stack

- **Frontend:** React + Vite + TypeScript, React Router, CSS a mano (sin librerías de UI, para
  entender bien cómo se arma todo).
- **Backend:** Node.js + Express + TypeScript.
- **Base de datos:** SQLite, manejada con Prisma.
- **Validación:** Zod, tanto en los formularios del frontend como en los endpoints del backend.
- **PDF:** pdfkit.

## Estructura del proyecto

```
arca-invoice-lab/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # modelos: BusinessSettings, Client, Product, Invoice, InvoiceItem
│   ├── src/
│   │   ├── index.ts             # arranque del servidor express
│   │   ├── lib/
│   │   │   ├── prisma.ts        # cliente de prisma
│   │   │   ├── pdf.ts           # armado del pdf de la factura
│   │   │   └── simulatedCae.ts  # generador de cae falso
│   │   ├── schemas/             # validaciones zod por entidad
│   │   └── routes/              # endpoints: settings, clients, products, invoices, dashboard
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/                # Dashboard, Clients, Products, Settings, InvoiceCreate, InvoiceHistory, InvoiceDetail
│   │   ├── components/           # Layout (sidebar) y SimBanner
│   │   ├── api/client.ts         # wrapper de fetch hacia el backend
│   │   ├── types/index.ts        # tipos compartidos
│   │   └── styles/global.css     # estilo blanco y negro, minimalista
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── roadmap.md
│   ├── security.md
│   └── simulated-invoicing-flow.md
├── .gitattributes
├── .gitignore
└── README.md
```

## Cómo correrlo

Hace falta Node.js 18 o superior.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Queda escuchando en `http://localhost:4000`.

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Queda en `http://localhost:5173`, ya apuntando al backend en el puerto 4000.

## Variables de entorno

Están documentadas en `backend/.env.example`:

| Variable         | Para qué es                                                       |
| ---------------- | ----------------------------------------------------------------- |
| `PORT`           | puerto del backend (default 4000)                                 |
| `DATABASE_URL`   | conexión a la base sqlite, prisma la crea sola                    |
| `SIMULATED_MODE` | tiene que quedar en `true` — el servidor no arranca si no lo está |
| `FRONTEND_URL`   | origen permitido para CORS (default `http://localhost:5173`)      |

No hace falta ninguna credencial fiscal real para levantar el proyecto.

## Flujo de uso

1. Cargar los datos del negocio en **Configuración**.
2. Crear al menos un cliente en **Clientes**.
3. Crear al menos un producto o servicio en **Productos**.
4. Ir a **Nueva factura**, elegir cliente e ítems, revisar la vista previa y confirmar.
5. La factura queda en el **Historial**, con opción de ver el detalle y bajar el PDF.

## Qué sigue

Lo que tengo pensado agregar en las próximas versiones está en
[`docs/roadmap.md`](./docs/roadmap.md) — incluyendo, más adelante y con más conocimientos, una
integración real con ARCA.

## Aviso

Este proyecto es de aprendizaje / portfolio. Ninguna factura generada acá tiene validez fiscal
real. No usar esta versión para facturar operaciones de verdad.
