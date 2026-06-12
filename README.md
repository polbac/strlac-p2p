# STRLAC P2P

Red de streaming distribuida para el sello [STRLAC](https://www.strlac.xyz/): catálogo propio, nodos auto-hospedados y reproducción desde el navegador sin depender de un único CDN.

Este repositorio se desarrolla **tech spec driven**: la especificación técnica es la fuente de verdad; el código y la infra siguen el spec, no al revés.

## Documentación

Sitio de docs (Nextra + Next.js): **`apps/docs`** — deploy en Vercel.

```bash
npm install
npm run dev:docs    # http://localhost:3000
npm run build:docs
```

| Recurso | Descripción |
|---------|-------------|
| [apps/docs](apps/docs) | Sitio de documentación (fuente canónica para deploy) |
| [docs/TECH_SPEC.md](docs/TECH_SPEC.md) | Tech spec en markdown (espejo; editar también en `apps/docs`) |
| [docs/WORK_PLAN.md](docs/WORK_PLAN.md) | Plan de trabajo en markdown |

### Deploy en Vercel

1. Importar el repo en [Vercel](https://vercel.com)
2. **Root Directory:** `apps/docs`
3. Framework: Next.js (detectado automáticamente)
4. El `vercel.json` en `apps/docs` instala dependencias desde la raíz del monorepo

Basado en el [Nextra Docs Starter Kit](https://vercel.com/templates/next.js/documentation-starter-kit).

## Estado del proyecto

**Fase actual:** documentación y diseño (pre-implementación). Sitio de docs en `apps/docs` listo para deploy en Vercel.

El borrador inicial del schema de catálogo vive en `packages/catalog/` pero el monorepo aún no está scaffolded por completo. Ver [WORK_PLAN.md](docs/WORK_PLAN.md) para el orden de implementación.

## Principios

1. **Control plane en Vercel, data plane en nodos** — metadata y registry online; el audio nunca pasa por Vercel.
2. **Oyentes solo en navegador** — streaming vía HTTP Range (v1), no sockets TCP directos.
3. **Nodo semilla = autoridad de sync** — si cae, los peers ya sincronizados siguen sirviendo.
4. **Operable a escala pequeña** — 2–5 nodos, ~20 oyentes simultáneos; sin over-engineering.

## Licencia

Por definir (música y código son activos del sello).
