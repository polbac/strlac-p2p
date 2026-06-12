# Tech Spec: Red P2P de streaming STRLAC

**Versión:** 1.0  
**Última actualización:** 2026-06-12  
**Estado:** Aprobado para implementación por fases

---

## 1. Contexto y objetivos

### 1.1 Contexto

STRLAC es un sello indie de música expandida. La web actual ([strlac.xyz](https://www.strlac.xyz/)) es un sitio estático en Vercel. La música se publica principalmente en Bandcamp y otras plataformas.

### 1.2 Objetivo del proyecto

Construir una red donde el catálogo del sello pueda escucharse desde la web propia mediante **nodos distribuidos** (computadoras, Raspberry Pi, servidores) que streaman audio, sin depender de una plataforma centralizada para la reproducción.

### 1.3 Statement filosófico

El catálogo puede seguir existiendo en Bandcamp u otras plataformas, pero **strlac.xyz** será el único lugar con streaming P2P del catálogo completo — una infraestructura propia y distribuida.

### 1.4 Restricciones acordadas

| Restricción | Valor |
|-------------|-------|
| Cliente oyente | Solo navegador (sin instalar app) |
| Escala inicial | 2–5 nodos, hasta ~20 oyentes simultáneos |
| Hosting web | Vercel (salvo limitación técnica insalvable) |
| Nodos | Multi-OS: Windows, macOS, Linux, ARM (Raspberry Pi) |

---

## 2. Decisiones de arquitectura (ADR resumidas)

### ADR-001: HTTP Range para streaming v1

**Decisión:** El navegador consume audio vía `GET` con header `Range` a URLs HTTPS públicas de los nodos.

**Motivo:** Los sockets TCP crudos no son accesibles desde el navegador. HTTP Range es compatible con `<audio>`, permite seeking nativo y es debuggeable.

**Alternativas descartadas en v1:** WebRTC (complejidad de señalización/NAT), relay por Vercel (costo, timeouts, no es P2P real).

### ADR-002: Daemon Node.js headless + Electron opcional

**Decisión:** El runtime de cada nodo es un **daemon Node.js**. Electron solo como UI opcional (bandeja, config) en desktop.

**Motivo:** Electron en Raspberry Pi es pesado (RAM/CPU). El daemon debe correr headless en ARM.

### ADR-003: Syncthing para sincronización v1

**Decisión:** Los archivos de audio se sincronizan entre nodos con Syncthing sobre una carpeta compartida. El daemon STRLAC observa esa carpeta.

**Motivo:** Evitar inventar protocolo de sync. Battle-tested, incremental, multi-OS.

**v2 opcional:** WebTorrent (más alineado con el statement P2P).

### ADR-004: Cloudflare Tunnel para NAT

**Decisión:** Cada nodo detrás de NAT expone su servidor HTTP vía Cloudflare Tunnel (`nodo-x.strlac.xyz`).

**Motivo:** Los sockets no resuelven NAT. Port forwarding manual no escala operativamente entre amigos del sello.

**Red de seguridad:** Al menos 1 VPS siempre online como nodo de respaldo.

### ADR-005: Vercel = control plane only

**Decisión:** Vercel aloja sitio, manifest de catálogo, registry de nodos y (futuro) señalización WebRTC. **Nunca** proxyea ni almacena audio.

**Motivo:** Functions tienen timeout (10–60s); ancho de banda y costo de streaming no son viables en serverless.

---

## 3. Arquitectura

```mermaid
flowchart TB
  subgraph vercel [Vercel - strlac.xyz]
    Site[Sitio + catálogo]
    CatalogAPI["GET /api/catalog"]
    NodesAPI["GET/POST /api/nodes"]
  end

  subgraph seed [Nodo semilla]
    SeedDaemon[Daemon Node.js]
    SeedStore[(Disco local)]
  end

  subgraph peers [Nodos peer]
    Peer1[Daemon + tunnel]
    Peer2[Raspberry Pi]
    Peer3[Laptop]
  end

  subgraph listeners [Oyentes]
    Browser[Navegador]
  end

  SeedDaemon -->|"publica manifest"| CatalogAPI
  SeedDaemon -->|"Syncthing"| Peer1
  SeedDaemon -->|"Syncthing"| Peer2
  SeedDaemon -->|"Syncthing"| Peer3

  Peer1 -->|"heartbeat 30s"| NodesAPI
  Peer2 -->|"heartbeat"| NodesAPI
  Peer3 -->|"heartbeat"| NodesAPI

  Browser -->|"1. nodos online"| NodesAPI
  Browser -->|"2. stream Range"| Peer1
```

### 3.1 Roles

| Componente | Responsabilidad |
|------------|-----------------|
| **Web (Next.js)** | Sitio, páginas de releases, reproductor, consume APIs |
| **API Catalog** | Sirve manifest JSON firmado del catálogo |
| **API Nodes** | Registry de nodos online (heartbeats) |
| **Nodo semilla** | Fuente de verdad para nuevos discos y manifest; sincroniza peers |
| **Nodos peer** | Replican catálogo, sirven HTTP Range, envían heartbeat |
| **Syncthing** | Sync de archivos entre nodos (externo al daemon, carpeta observada) |
| **cloudflared** | Expone HTTPS público para nodos sin IP pública |

### 3.2 Comportamiento ante fallos

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| Nodo semilla apagado | Peers ya sincronizados siguen sirviendo; no hay nuevas publicaciones |
| Un peer cae | Player prueba otro nodo (fallback) |
| Ningún nodo online | UI: "No hay nodos disponibles ahora mismo" |
| Manifest desactualizado en peer | Daemon rechaza servir tracks con hash mismatch |

---

## 4. Estructura del monorepo (objetivo)

```
strlac-p2p/
├── apps/
│   ├── web/              # Next.js → Vercel
│   ├── node-daemon/      # Node.js headless (Fastify)
│   ├── publish-cli/      # CLI publicar releases (Fase 2)
│   └── node-ui/          # Electron opcional (Fase 3+)
├── packages/
│   ├── catalog/          # Tipos + validación Zod del manifest
│   ├── protocol/         # Heartbeat, selección de nodo, health check
│   └── player/           # Componente React del reproductor
├── docs/                 # Esta documentación
└── turbo.json
```

---

## 5. Contratos de datos

### 5.1 Catalog Manifest (v3)

Archivo JSON servido en `GET /api/catalog` o embebido estáticamente en Fase 0.

```json
{
  "version": 3,
  "updatedAt": "2026-06-12T00:00:00Z",
  "signature": "ed25519:base64...",
  "releases": [
    {
      "id": "STRLC009",
      "title": "CALATO + 8 COMPOSITORXS",
      "artist": "CALATO + 8 compositorxs",
      "year": 2025,
      "coverArt": "/artwork/STRLC009.jpg",
      "externalLinks": {
        "bandcamp": "https://strlac.bandcamp.com/album/..."
      },
      "tracks": [
        {
          "id": "STRLC009-01",
          "title": "Track title",
          "duration": 245,
          "trackNumber": 1,
          "files": {
            "flac": {
              "path": "STRLC009/01-title.flac",
              "sha256": "abc123...",
              "sizeBytes": 45000000
            },
            "stream": {
              "path": "STRLC009/01-title.ogg",
              "sha256": "def456...",
              "sizeBytes": 3200000,
              "mimeType": "audio/ogg"
            }
          }
        }
      ]
    }
  ]
}
```

**Reglas:**
- `stream` es obligatorio por track (formato de reproducción web).
- `flac` es opcional (archivo maestro para sync).
- `signature` obligatoria desde Fase 2 (Ed25519, clave del sello).
- Paths relativos a la raíz de la carpeta Syncthing del catálogo.

**Schema Zod:** `packages/catalog/src/types.ts` (borrador existente).

### 5.2 Node Heartbeat

`POST /api/nodes/heartbeat` (autenticado con token por nodo).

```json
{
  "nodeId": "peer-madrid-01",
  "publicUrl": "https://peer-madrid-01.strlac.xyz",
  "tracks": ["STRLC009-01", "STRLC009-02"],
  "maxConnections": 5,
  "bandwidthKbps": 5000
}
```

**Respuesta:** `204 No Content`

El registry almacena `lastSeen` y expira nodos sin heartbeat en 90 segundos.

### 5.3 Node Registry (lectura)

`GET /api/nodes?track=STRLC009-01`

```json
{
  "nodes": [
    {
      "nodeId": "peer-madrid-01",
      "publicUrl": "https://peer-madrid-01.strlac.xyz",
      "lastSeen": "2026-06-12T14:30:00Z",
      "latencyMs": null
    }
  ]
}
```

El cliente mide latencia con `HEAD` al endpoint de stream antes de reproducir.

### 5.4 Stream URL (nodo)

`GET {publicUrl}/stream/{trackId}`

- Soporta `Range: bytes=0-`
- Responde `206 Partial Content` con `Accept-Ranges: bytes`
- `Content-Type` según manifest (`audio/ogg`, `audio/mpeg`, etc.)
- CORS: `Access-Control-Allow-Origin: https://www.strlac.xyz` (y preview de Vercel)

`HEAD /stream/{trackId}` para health check (200 si el archivo existe y hash OK).

---

## 6. Flujos

### 6.1 Reproducción (oyente)

```mermaid
sequenceDiagram
  participant U as Usuario
  participant W as strlac.xyz
  participant R as Registry
  participant N as Nodo

  U->>W: Play track
  W->>R: GET /api/nodes?track=ID
  R-->>W: nodos online
  loop por cada nodo
    W->>N: HEAD /stream/ID
  end
  W->>N: audio src = GET Range
  N-->>W: chunks
  W-->>U: reproducción
```

### 6.2 Publicación de release (Fase 2)

1. Operador corre `publish-cli` con carpeta del release.
2. CLI calcula SHA-256 de cada archivo, genera manifest, firma con clave Ed25519.
3. Manifest se sube a Vercel (git commit o API).
4. Syncthing propaga archivos desde semilla a peers.
5. Nodos detectan manifest nuevo, verifican hashes locales, actualizan lista de tracks en heartbeat.

### 6.3 Sync entre nodos

1. Carpeta `~/strlac-catalog/` compartida vía Syncthing.
2. Semilla introduce nuevos archivos; peers reciben automáticamente.
3. Daemon polling cada 60s: descarga manifest, compara hashes, reporta tracks disponibles.

---

## 7. Stack tecnológico

| Capa | Tecnología | Notas |
|------|------------|-------|
| Web | Next.js 15+ App Router | Deploy en Vercel |
| Registry | Vercel KV | 5 nodos no justifican Postgres |
| Daemon | Node.js 22 + Fastify | Multiplataforma, ARM OK |
| UI nodos | Electron (opcional) | Solo desktop, Fase 3+ |
| Validación | Zod | Shared en monorepo |
| Sync | Syncthing | Externo, documentado en ops |
| Túneles | cloudflared | Por nodo |
| Audio stream | Ogg Opus 128kbps | Transcode desde FLAC al publicar |
| Audio archivo | FLAC | Maestro en carpeta sync |
| Firma manifest | Ed25519 | `tweetnacl` o `crypto` nativo |

---

## 8. Seguridad

| Amenaza | Mitigación |
|---------|------------|
| Nodo malicioso en registry | Token secreto por nodo en heartbeat; solo operadores del sello |
| Manifest tampered | Firma Ed25519 verificada por nodos y web |
| Hotlinking de audio | CORS restrictivo; opcional token efímero en v2 |
| DDoS a nodos hogareños | `maxConnections` por nodo; rate limit en daemon |

---

## 9. Fuera de alcance (v1)

- WebRTC / WebTorrent
- App de oyente (Electron/Tauri)
- Fans aportando nodos (onboarding público)
- DRM o restricción por región
- Reemplazar Bandcamp

---

## 10. Métricas de éxito

| Métrica | Objetivo v1 |
|---------|-------------|
| Tiempo hasta play (nodo online) | < 3s |
| Seeking | Funcional en Chrome, Safari, Firefox móvil |
| Nodos mínimos en producción | 2 + 1 VPS respaldo |
| Uptime percibido | Catálogo escuchable si ≥1 nodo online |
| Nueva release → disponible en peers | < 1h (depende Syncthing) |

---

## 11. Referencias

- [STRLAC web actual](https://www.strlac.xyz/)
- [Syncthing](https://syncthing.net/)
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
- [HTTP Range Requests (RFC 7233)](https://datatracker.ietf.org/doc/html/rfc7233)
