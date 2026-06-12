# STRLAC P2P

Red de streaming distribuida para el sello [STRLAC](https://www.strlac.xyz/): catálogo propio, nodos auto-hospedados y reproducción desde el navegador sin depender de un único CDN.

Este repositorio se desarrolla **tech spec driven**: la especificación técnica es la fuente de verdad; el código y la infra siguen el spec, no al revés.

## Documentación

| Documento | Descripción |
|-----------|-------------|
| [docs/TECH_SPEC.md](docs/TECH_SPEC.md) | Especificación técnica completa (arquitectura, contratos, decisiones) |
| [docs/WORK_PLAN.md](docs/WORK_PLAN.md) | Plan de trabajo por fases, criterios de aceptación y flujo de desarrollo |
| [docs/examples/manifest-STRLC009.json](docs/examples/manifest-STRLC009.json) | Ejemplo de manifest de catálogo (release piloto) |
| [docs/ops/NODE_SETUP.md](docs/ops/NODE_SETUP.md) | Guía operativa: Syncthing, Cloudflare Tunnel, daemon |

## Estado del proyecto

**Fase actual:** documentación y diseño (pre-implementación).

El borrador inicial del schema de catálogo vive en `packages/catalog/` pero el monorepo aún no está scaffolded por completo. Ver [WORK_PLAN.md](docs/WORK_PLAN.md) para el orden de implementación.

## Principios

1. **Control plane en Vercel, data plane en nodos** — metadata y registry online; el audio nunca pasa por Vercel.
2. **Oyentes solo en navegador** — streaming vía HTTP Range (v1), no sockets TCP directos.
3. **Nodo semilla = autoridad de sync** — si cae, los peers ya sincronizados siguen sirviendo.
4. **Operable a escala pequeña** — 2–5 nodos, ~20 oyentes simultáneos; sin over-engineering.

## Licencia

Por definir (música y código son activos del sello).
