# @strlac/docs

Sitio de documentación técnica STRLAC P2P, basado en [Nextra Docs Starter Kit](https://vercel.com/templates/next.js/documentation-starter-kit).

- **Solo dark mode** — sin toggle de tema
- **Contenido:** tech spec, plan de trabajo, guías de nodos, referencia API

## Desarrollo local

Desde la raíz del monorepo:

```bash
npm install
npm run dev:docs
```

Abre [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build:docs
```

## Deploy en Vercel

### Opción A — Dashboard (recomendada)

1. [Importar el repo](https://vercel.com/new) `polbac/strlac-p2p`
2. **Root Directory:** `apps/docs`
3. Framework Preset: **Next.js** (auto)
4. Deploy

El archivo [`vercel.json`](./vercel.json) ejecuta `npm install` desde la raíz del monorepo para resolver workspaces.

### Opción B — CLI

```bash
npx vercel --cwd apps/docs
```

### Dominio sugerido

- `docs.strlac.xyz` — CNAME al proyecto Vercel
- O subpath en el mismo proyecto que strlac.xyz (requiere rewrites en el sitio principal)

## Estructura de páginas

```
pages/
├── index.mdx              # Inicio
├── proyecto/
│   ├── tech-spec.mdx      # Especificación técnica
│   └── work-plan.mdx      # Plan por fases
├── nodos/
│   ├── setup.mdx          # Guía general
│   ├── syncthing.mdx
│   ├── cloudflare-tunnel.mdx
│   └── troubleshooting.mdx
└── referencia/
    ├── manifest.mdx
    └── api.mdx
```

## Sincronizar con docs/

Los archivos en `docs/` del monorepo son espejo en markdown plano. La fuente para el sitio deployado es `apps/docs/pages/`. Al editar el tech spec, actualizar ambos o migrar del todo a Nextra.
