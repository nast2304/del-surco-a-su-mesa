# 🌱 Del surco a su mesa

Plataforma que conecta a **pequeños productores** con **compradores** de su región.
Reto **"Del campo al mercado"** — Hackathon Alquicolibrí 2026.

## Flujo que evalúa el jurado

1. Un **productor** se registra y publica un producto (foto, descripción, precio, disponibilidad).
2. Un **comprador** lo encuentra en el catálogo (búsqueda + filtro por municipio) y envía una **solicitud**.
3. El productor consulta la solicitud en su panel y **actualiza su estado** (pendiente → aceptada → entregada).
4. Cuando el productor la **acepta**, el comprador puede **pagar con Mercado Pago** (tarjeta, OXXO, SPEI). El productor ve la etiqueta **💳 Pagado**.

Los precios/disponibilidad de prueba se muestran con la etiqueta **"Dato de prueba"**. Los pagos usan las **credenciales de prueba** de Mercado Pago (no se cobra dinero real).

## Stack

| Parte | Herramienta |
|---|---|
| Frontend + backend | Next.js 15 (App Router, Server Actions) + TypeScript |
| Base de datos, login, fotos | Supabase (Postgres + Auth + Storage, con RLS) |
| Estilos | Tailwind CSS 4 |
| Pagos | Mercado Pago Checkout Pro (API REST, modo de prueba) |
| Publicación | Vercel |

## Arrancar en tu compu

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea un proyecto gratis en [supabase.com](https://supabase.com). En **SQL Editor** ejecuta, en orden:
   - `supabase/schema.sql`
   - `supabase/seed.sql` (cambien los municipios por los de su región)
3. En Supabase → **Authentication → Providers → Email**, desactiva *Confirm email* para la demo.
4. Copia `.env.example` como `.env.local` y pon la URL y la *anon key* (Project Settings → API).
5. Levanta el servidor:
   ```bash
   npm run dev
   ```
   y abre http://localhost:3000

### Pasarela de pago (Mercado Pago)

Sin estas claves la app funciona igual, solo no aparece el botón **Pagar**.

1. En Supabase → SQL Editor ejecuta `supabase/pagos.sql` (solo si ya habían corrido `schema.sql` antes; los proyectos nuevos ya lo traen).
2. Crea una cuenta en [Mercado Pago Developers](https://www.mercadopago.com.mx/developers) → **Tus integraciones → Crear aplicación** (producto: *Checkout Pro*).
3. En la aplicación, abre **Credenciales de prueba** y copia el **Access Token**.
4. Agrega a `.env.local` (y en Vercel → Settings → Environment Variables):
   ```
   MP_ACCESS_TOKEN=TEST-...                 # Access Token de prueba de Mercado Pago
   SUPABASE_SERVICE_ROLE_KEY=...            # Supabase → Project Settings → API → service_role
   ```
   Las dos son **secretas**: nunca con prefijo `NEXT_PUBLIC_` ni en el repo.
5. Para probar, en Mercado Pago → **Cuentas de prueba** crea un *comprador de prueba* e inicia sesión con él al pagar. Usa las **tarjetas de prueba** que vienen en la documentación de Checkout Pro (nombre del titular `APRO` = aprobado, `OTHE` = rechazado).

Cómo funciona por dentro:
- El total (precio × cantidad) se calcula en el servidor; el navegador nunca manda el monto.
- Al regresar de Mercado Pago (`/pagos/resultado`) y con el aviso automático (`/api/pagos/webhook`, solo en la versión publicada con https) el servidor **consulta el pago directamente a Mercado Pago** antes de marcar la solicitud como pagada.
- Con la sesión normal solo se puede cambiar el `estado` de una solicitud; las columnas del pago solo las escribe el servidor con la clave `service_role`.
- En `localhost` Mercado Pago no regresa solo: al terminar, toca **"Volver al sitio"**.

> Solo **una** persona crea el proyecto de Supabase y comparte la URL y la anon key con el equipo por un medio privado (nunca en el repo).

## Estructura

```
supabase/
  schema.sql            Tablas, roles, triggers, políticas RLS y bucket de fotos
  seed.sql              Municipios iniciales
src/
  middleware.ts         Refresca la sesión de Supabase
  lib/
    supabase/client.ts  Cliente para componentes del navegador
    supabase/server.ts  Cliente para el servidor + obtenerSesion()
    types.ts            Tipos de las tablas
  components/
    Encabezado.tsx      Navegación según el rol
    EtiquetaPrueba.tsx  Etiqueta "Dato de prueba"
  app/
    page.tsx            Inicio
    login/              Entrar
    registro/           Registro con rol productor / comprador
    catalogo/           Catálogo con búsqueda y filtro por municipio
    producto/[id]/      Ficha del producto + solicitud + botón de WhatsApp
    panel/              Panel del productor (publicar / dar de baja)
    solicitudes/        Solicitudes del comprador / cambio de estado del productor / botón Pagar
    pagos/resultado/    Regreso de Mercado Pago: confirma el pago
    api/pagos/webhook/  Aviso automático de Mercado Pago
    auth/salir/         Cerrar sesión
```

### Base de datos

- **municipios** — catálogo de municipios
- **perfiles** — un perfil por usuario con `rol` (`productor` | `comprador`), teléfono y municipio
- **productos** — del productor; `es_prueba` marca los datos de prueba
- **solicitudes** — pedido/contacto del comprador con `estado` (`pendiente`, `aceptada`, `rechazada`, `entregada`) y datos del pago (`pago_estado`, `pago_id`, `pago_monto`, `pagado_en`)

## Reparto del equipo

Cada persona trabaja **solo en su área** y en su propia rama. El detalle de quién revisa qué está en [`.github/CODEOWNERS`](.github/CODEOWNERS).

| # | Rama sugerida | Responsable de (carpetas) | Usuario GitHub |
|---|---|---|---|
| 1 | `feature/auth-perfiles` | `src/app/login/`, `src/app/registro/`, `src/app/auth/`, `src/lib/supabase/`, `src/lib/types.ts`, `src/middleware.ts` | @josedejesusamador27-create |
| 2 | `feature/catalogo` | `src/app/catalogo/`, `src/app/producto/[id]/` | *pendiente* |
| 3 | `feature/panel-productor` | `src/app/panel/` (alta, **edición** `/panel/editar/[id]` y baja) | @crissanchez123ms-del |
| 4 | `feature/solicitudes` | `src/app/solicitudes/` (cambio de estado, datos de prueba) | @josedejesusamador27-create |
| 5 | `feature/base-datos` | `supabase/schema.sql`, `supabase/seed.sql`, `supabase/permisos.sql` | @nast2304 |
| — | *(compartido)* | `src/components/`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` | *todo el equipo* |

> ⚠️ **Archivos compartidos:** si necesitas cambiar `Encabezado.tsx`, `layout.tsx`, `types.ts` o `globals.css`, avisa al equipo antes para evitar conflictos.

### Reglas del equipo

1. **Nunca** hacer `push` directo a `main`: todo entra por Pull Request.
2. Actualiza `main` **antes** de empezar cada tarea.
3. Una rama por tarea, no una rama eterna por persona.
4. Prefijos permitidos: `feature/`, `fix/`, `chore/`.
5. Al abrir el PR, completa la plantilla y pide revisión a quien corresponda.

## Cómo trabajamos con Git

```bash
git checkout main
git pull
git checkout -b feature/mi-tarea
# ...cambios...
git add .
git commit -m "Describe el cambio"
git push -u origin feature/mi-tarea
```

Luego abre un **Pull Request** en GitHub; otro compañero lo revisa y se hace *merge* a `main`.
Nunca subas `.env.local`.

## Ideas extra (si sobra tiempo)

- Mapa de productores por municipio
- Calendario de temporada (qué hay cada mes)
- PWA instalable para zonas con mala señal
- Descontar la disponibilidad del producto cuando se paga
- Código QR por productor para su puesto en el mercado
