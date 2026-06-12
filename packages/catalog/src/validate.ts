import { CatalogManifestSchema, type CatalogManifest } from "./types.js";

export function parseCatalogManifest(data: unknown): CatalogManifest {
  return CatalogManifestSchema.parse(data);
}

export function safeParseCatalogManifest(data: unknown) {
  return CatalogManifestSchema.safeParse(data);
}

export function findTrack(manifest: CatalogManifest, trackId: string) {
  for (const release of manifest.releases) {
    const track = release.tracks.find((t) => t.id === trackId);
    if (track) {
      return { release, track };
    }
  }
  return null;
}

export function findRelease(manifest: CatalogManifest, releaseId: string) {
  return manifest.releases.find((r) => r.id === releaseId) ?? null;
}

export function getAllTrackIds(manifest: CatalogManifest): string[] {
  return manifest.releases.flatMap((r) => r.tracks.map((t) => t.id));
}
