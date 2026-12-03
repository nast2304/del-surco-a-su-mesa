# 🌱 Del surco a su mesa

Plataforma que conecta a **pequeños productores** con **compradores** de su región.
Reto **"Del campo al mercado"** — Hackathon Alquicolibrí 2026.

## Flujo que evalúa el jurado

1. Un **productor** se registra y publica un producto (foto, descripción, precio, disponibilidad).
2. Un **comprador** lo encuentra en el catálogo (búsqueda + filtro por municipio) y envía una **solicitud**.
3. El productor consulta la solicitud en su panel y **actualiza su estado** (pendiente → aceptada → entregada).

Reglas del reto: no hay pasarela de pago, y los precios/disponibilidad de prueba se muestran con la etiqueta **"Dato de prueba"**.

## Stack

| Parte | Herramienta |
|---|---|
| Frontend + backend | Next.js 15 (App Router, Server Actions) + TypeScript |
| Base de datos, login, fotos | Supabase (Postgres + Auth + Storage, con RLS) |
| Estilos | Tailwind CSS 4 |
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
    solicitudes/        Solicitudes del comprador / cambio de estado del productor
    auth/salir/         Cerrar sesión
```

### Base de datos

- **municipios** — catálogo de municipios
- **perfiles** — un perfil por usuario con `rol` (`productor` | `comprador`), teléfono y municipio
- **productos** — del productor; `es_prueba` marca los datos de prueba
- **solicitudes** — pedido/contacto del comprador con `estado` (`pendiente`, `aceptada`, `rechazada`, `entregada`)

## Reparto del equipo

Cada persona trabaja **solo en su área** y en su propia rama. El detalle de quién revisa qué está en [`.github/CODEOWNERS`](.github/CODEOWNERS).

| # | Rama sugerida | Responsable de (carpetas) | Usuario GitHub |
|---|---|---|---|
| 1 | `feature/auth-perfiles` | `src/app/login/`, `src/app/registro/`, `src/app/auth/`, `src/lib/supabase/`, `src/lib/types.ts`, `src/middleware.ts` | @nast2304 |
| 2 | `feature/catalogo` | `src/app/catalogo/`, `src/app/producto/[id]/` | *pendiente* |
| 3 | `feature/panel-productor` | `src/app/panel/` (alta, **edición** `/panel/editar/[id]` y baja) | *pendiente* |
| 4 | `feature/solicitudes` | `src/app/solicitudes/` (cambio de estado, datos de prueba) | *pendiente* |
| 5 | `feature/base-datos` | `supabase/schema.sql`, `supabase/seed.sql`, `supabase/permisos.sql` | *pendiente* |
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
- Código QR por productor para su puesto en el mercado
