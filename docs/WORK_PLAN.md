# Plan de trabajo — Tech Spec Driven

Este documento define **cómo** ejecutar el proyecto usando [TECH_SPEC.md](./TECH_SPEC.md) como fuente de verdad.

---

## Metodología: Tech Spec Driven Development

### Principio

Cada entrega de código debe poder trazarse a una sección del tech spec. Si el código contradice el spec, o el spec está incompleto, **se actualiza el spec primero** (PR separado o commit de docs) y luego se implementa.

### Ciclo por feature

```
1. Leer sección relevante del TECH_SPEC.md
2. Verificar que contratos (JSON, URLs, flujos) están definidos
3. Implementar contra el contrato
4. Validar criterios de aceptación de la fase
5. Actualizar spec solo si hubo decisión nueva (ADR)
```

### Definition of Done (global)

- [ ] Cumple contrato del tech spec (tipos, APIs, comportamiento ante fallos)
- [ ] `npm run typecheck` pasa en el monorepo
- [ ] Documentación de ops actualizada si hay pasos manuales nuevos
- [ ] Probado en el entorno mínimo descrito en la fase

---

## Mapa de fases

| Fase | Nombre | Duración est. | Spec refs | Entregable principal |
|------|--------|---------------|-----------|----------------------|
| 0 | Fundamentos | 2–3 semanas | §4, §5.1, §6.1 | Player web + manifest estático |
| 1 | Red mínima viable | 3–4 semanas | §3, §5.2–5.4, §6.3 | Daemon + registry + fallback |
| 2 | Operación del sello | 2 semanas | §6.2, §8 | CLI publicar + firma + status page |
| 3 | Opcional | TBD | §9 inverso | WebRTC, WebTorrent, nodos fans |

---

## Fase 0 — Fundamentos

**Objetivo:** Validar UX de streaming y fijar el contrato del catálogo antes de construir la red.

### Tareas

| ID | Tarea | Spec | Depende de |
|----|-------|------|------------|
| 0.1 | Scaffold monorepo Turborepo | §4 | — |
| 0.2 | Package `@strlac/catalog` (Zod + exports) | §5.1 | 0.1 |
| 0.3 | Manifest estático STRLC009 | §5.1, ejemplo | 0.2 |
| 0.4 | App `web` Next.js: layout + home STRLAC | §3.1 | 0.1 |
| 0.5 | Página `/releases/[id]` con tracklist | §5.1 | 0.3, 0.4 |
| 0.6 | Package `@strlac/player` con HTTP Range | §5.4, §6.1 | 0.2 |
| 0.7 | Player apuntando a **1 URL fija** de nodo | ADR-001 | 0.6 + nodo manual |
| 0.8 | Deploy preview en Vercel | ADR-005 | 0.4 |

### Criterios de aceptación

- [ ] Manifest STRLC009 valida contra schema Zod
- [ ] Usuario puede dar play y hacer seek en Chrome y Safari iOS
- [ ] Latencia hasta primer audio < 5s (nodo local o túnel de prueba)
- [ ] Sitio mantiene identidad visual STRLAC (tipografía, minimalismo)

### Spike manual (antes de 0.7)

Montar un servidor HTTP mínimo que sirva un `.ogg` con Range (puede ser `npx serve` + nginx, o un script de 50 líneas). Documentar URL en `.env.local` del web app.

### No hacer en Fase 0

- Registry de nodos
- Heartbeat
- Syncthing automatizado
- Firma criptográfica

---

## Fase 1 — Red mínima viable

**Objetivo:** Múltiples nodos, selección automática, sync documentado.

### Tareas

| ID | Tarea | Spec | Depende de |
|----|-------|------|------------|
| 1.1 | Package `@strlac/protocol` (tipos heartbeat, selector) | §5.2, §5.3 | 0.2 |
| 1.2 | App `node-daemon`: servidor Fastify + Range | §5.4 | 0.2, 1.1 |
| 1.3 | Verificación SHA-256 antes de servir | §3.2 | 1.2 |
| 1.4 | Heartbeat cada 30s a registry | §5.2 | 1.1, 1.2 |
| 1.5 | `GET/POST /api/nodes` con Vercel KV | §5.2, §5.3 | 0.4 |
| 1.6 | Player: fetch nodos + fallback | §6.1 | 0.6, 1.5 |
| 1.7 | Health check `HEAD` antes de play | §5.4 | 1.6 |
| 1.8 | Guía ops: Syncthing semilla↔2 peers | §6.3, ops doc | — |
| 1.9 | Guía ops: Cloudflare Tunnel por nodo | ADR-004, ops doc | — |
| 1.10 | 1 VPS nodo siempre-online | §3.2 | 1.2, 1.9 |

### Criterios de aceptación

- [ ] Con 2 nodos online, si uno cae el player sigue en < 5s
- [ ] Nodo sin archivo (hash mismatch) no aparece en registry o falla HEAD
- [ ] Nuevo track en semilla llega a peer vía Syncthing y aparece en heartbeat (< 1h)
- [ ] CORS correcto desde dominio producción y `*.vercel.app`

### Infra necesaria

- Vercel KV (o Upstash Redis vía Marketplace)
- `NODE_AUTH_TOKEN` por nodo (env)
- Cloudflare account para túneles
- VPS mínimo (ej. Hetzner CX11) para nodo respaldo

---

## Fase 2 — Operación del sello

**Objetivo:** Publicar un disco sin editar JSON a mano.

### Tareas

| ID | Tarea | Spec | Depende de |
|----|-------|------|------------|
| 2.1 | `publish-cli`: scan carpeta → manifest | §6.2 | 0.2 |
| 2.2 | Transcode FLAC → Ogg Opus (ffmpeg) | §7 | 2.1 |
| 2.3 | Firma Ed25519 del manifest | §5.1, §8 | 2.1 |
| 2.4 | Daemon verifica firma al cargar manifest | §8 | 1.2, 2.3 |
| 2.5 | Página `/status`: nodos online, última sync | §10 | 1.5 |
| 2.6 | `GET /api/catalog` sirve manifest firmado | §5.1 | 2.3 |

### Criterios de aceptación

- [ ] Publicar release STRLC010 de punta a punta en < 30 min (operador)
- [ ] Manifest alterado manualmente es rechazado por nodos
- [ ] `/status` muestra al menos nodeId, lastSeen, tracks count

---

## Fase 3 — Opcional (backlog)

Solo iniciar si Fase 1–2 son estables en producción.

| Item | Spec | Notas |
|------|------|-------|
| WebRTC transport | ADR-001 v2 | Señalización en Vercel |
| WebTorrent sync | ADR-003 v2 | Más "statement" |
| Electron node-ui | ADR-002 | Bandeja sistema |
| Onboarding nodos fans | §9 | Límites bandwidth, moderación |

---

## Orden de implementación recomendado

```mermaid
gantt
  title STRLAC P2P - Orden de trabajo
  dateFormat YYYY-MM-DD
  section Fase0
  Monorepo y catalog     :f01, 2026-06-15, 5d
  Web y player estatico  :f02, after f01, 7d
  section Fase1
  Daemon y protocol      :f11, after f02, 10d
  Registry y fallback    :f12, after f11, 7d
  Ops Syncthing y tunnel :f13, after f11, 5d
  section Fase2
  Publish CLI y firma    :f21, after f12, 10d
  Status page            :f22, after f21, 3d
```

---

## Roles sugeridos (equipo sello)

| Rol | Responsabilidad |
|-----|-----------------|
| **Dev web** | `apps/web`, `packages/player`, Vercel |
| **Dev infra/nodos** | `apps/node-daemon`, ops, VPS, túneles |
| **Operador catálogo** | Master FLAC, `publish-cli`, Syncthing semilla |
| **Operador nodos** | Mantener 1–2 peers online, seguir NODE_SETUP.md |

En un equipo de 2–3 personas, los roles se solapan.

---

## Gestión de decisiones

Nuevas decisiones técnicas se documentan como sección **ADR-00X** en [TECH_SPEC.md](./TECH_SPEC.md) §2, con:

- Contexto
- Decisión
- Alternativas consideradas
- Consecuencias

No implementar desviaciones del spec sin ADR.

---

## Riesgos y checkpoints

| Checkpoint | Pregunta | Si la respuesta es no |
|------------|----------|------------------------|
| Fin Fase 0 | ¿El streaming suena bien en móvil? | Ajustar formato/bitrate antes de Fase 1 |
| Fin Fase 1 | ¿2 nodos pueden servir 5 oyentes cada uno? | Bajar `maxConnections`, subir VPS |
| Fin Fase 2 | ¿Publicar un disco es repetible sin el dev? | Mejorar CLI y docs ops |

---

## Checklist antes de producción (strlac.xyz)

- [ ] Al menos 2 nodos + 1 VPS con túnel estable
- [ ] Manifest firmado en producción
- [ ] Mensaje UX cuando no hay nodos
- [ ] Bandcamp links en manifest (no romper distribución actual)
- [ ] Variables de entorno documentadas
- [ ] Backup clave Ed25519 del sello (offline)

---

## Próximo paso inmediato

**Fase 0, tarea 0.1:** Completar scaffold del monorepo según §4 del tech spec. El borrador de `@strlac/catalog` ya existe; falta `apps/web`, `packages/protocol`, `packages/player`, y wiring Turborepo.

Ver [README.md](../README.md) para índice de documentación.
