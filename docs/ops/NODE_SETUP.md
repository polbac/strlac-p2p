# Guía operativa: configuración de nodos

Documento de referencia para operadores de nodos STRLAC. Implementación detallada pendiente hasta Fase 1; los pasos aquí definen el **objetivo operativo** del tech spec.

---

## Requisitos por nodo

| Recurso | Mínimo | Recomendado |
|---------|--------|-------------|
| CPU | 1 core | 2 cores |
| RAM | 512 MB (daemon) | 2 GB |
| Disco | Tamaño del catálogo + 20% | SSD |
| Red | 10 Mbps upload | 50+ Mbps upload |
| SO | Linux, macOS, Windows | Linux en VPS; macOS/Win en hogar |

**Raspberry Pi:** solo daemon headless (sin Electron). Pi 4 con 2GB+ RAM.

---

## Estructura de carpetas

```
~/strlac-catalog/          # Carpeta Syncthing compartida
├── manifest.json          # Opcional local; el daemon prefiere fetch remoto
├── STRLC009/
│   ├── 01-track.ogg
│   └── 01-track.flac
└── STRLC010/
    └── ...
```

---

## 1. Syncthing (sync de archivos)

### Semilla (nodo principal de sync)

1. Instalar [Syncthing](https://syncthing.net/downloads/).
2. Crear carpeta `strlac-catalog` y marcarla como **Send Only** hacia los peers.
3. Compartir con cada peer por Device ID.
4. Los nuevos releases se copian aquí primero; Syncthing propaga.

### Peers

1. Instalar Syncthing.
2. Aceptar share de la semilla.
3. Carpeta en modo **Receive Only** (opcional, evita edits accidentales).
4. Verificar que archivos aparecen y tamaños coinciden.

### Verificación

```bash
# Comparar hash local con manifest (cuando exista publish-cli)
sha256sum ~/strlac-catalog/STRLC009/01-track.ogg
```

---

## 2. Cloudflare Tunnel (exposición HTTPS)

Cada nodo necesita URL pública para que el navegador streamée sin abrir puertos en el router.

### Pasos (por nodo)

1. Instalar `cloudflared`: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
2. Autenticar: `cloudflared tunnel login`
3. Crear túnel: `cloudflared tunnel create strlac-peer-01`
4. Configurar ingress apuntando al daemon local (puerto 3847 por defecto):

```yaml
# ~/.cloudflared/config.yml
tunnel: <TUNNEL_ID>
credentials-file: /path/to/<TUNNEL_ID>.json

ingress:
  - hostname: peer-01.strlac.xyz
    service: http://localhost:3847
  - service: http_status:404
```

5. Crear DNS CNAME en Cloudflare: `peer-01` → `<TUNNEL_ID>.cfargotunnel.com`
6. Ejecutar: `cloudflared tunnel run strlac-peer-01`

### VPS siempre-online

Repetir el mismo proceso en un VPS (Hetzner, DigitalOcean, etc.) como **nodo de respaldo**. Este nodo debe estar siempre en el registry.

---

## 3. Daemon STRLAC (cuando exista en Fase 1)

Variables de entorno previstas:

```bash
NODE_ID=peer-madrid-01
PUBLIC_URL=https://peer-01.strlac.xyz
CATALOG_DIR=~/strlac-catalog
REGISTRY_URL=https://www.strlac.xyz/api/nodes
NODE_AUTH_TOKEN=<secreto-compartido-con-vercel>
MANIFEST_URL=https://www.strlac.xyz/api/catalog
PORT=3847
MAX_CONNECTIONS=5
HEARTBEAT_INTERVAL_MS=30000
```

Comandos previstos:

```bash
# Instalación (futuro)
npm install -g @strlac/node-daemon

# Ejecución
strlac-node --config ~/.strlac/node.env
```

---

## 4. Checklist de nodo listo para producción

- [ ] Syncthing sincronizado (verde, 100%)
- [ ] Daemon corriendo y responde `HEAD /health`
- [ ] `HEAD /stream/STRLC009-01` → 200
- [ ] Túnel Cloudflare activo (systemd o launchd)
- [ ] Heartbeat visible en `/status` de la web
- [ ] CORS: stream funciona desde strlac.xyz

---

## 5. Troubleshooting

| Síntoma | Causa probable | Acción |
|---------|----------------|--------|
| No aparece en registry | Token incorrecto o heartbeat falla | Revisar logs daemon, `NODE_AUTH_TOKEN` |
| 404 en stream | Archivo no sync o path distinto al manifest | Comparar paths y hashes |
| CORS error en browser | Origen no permitido | Añadir dominio en config CORS del daemon |
| Buffering constante | Upload insuficiente | Reducir `MAX_CONNECTIONS` o usar VPS |

---

## Referencias

- [TECH_SPEC.md](../TECH_SPEC.md) — contratos API
- [WORK_PLAN.md](../WORK_PLAN.md) — Fase 1 tareas 1.8–1.10
