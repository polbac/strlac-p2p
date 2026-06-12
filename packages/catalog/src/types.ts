import { z } from "zod";

export const FileEntrySchema = z.object({
  path: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i),
  sizeBytes: z.number().int().positive().optional(),
  mimeType: z.string().optional(),
});

export const TrackFilesSchema = z.object({
  flac: FileEntrySchema.optional(),
  stream: FileEntrySchema,
});

export const TrackSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  duration: z.number().int().positive(),
  trackNumber: z.number().int().positive().optional(),
  files: TrackFilesSchema,
});

export const ExternalLinksSchema = z.object({
  bandcamp: z.string().url().optional(),
  spotify: z.string().url().optional(),
});

export const ReleaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  artist: z.string().min(1),
  year: z.number().int().min(1900).max(2100).optional(),
  coverArt: z.string().optional(),
  description: z.string().optional(),
  externalLinks: ExternalLinksSchema.optional(),
  tracks: z.array(TrackSchema).min(1),
});

export const CatalogManifestSchema = z.object({
  version: z.literal(3),
  updatedAt: z.string().datetime(),
  signature: z.string().optional(),
  releases: z.array(ReleaseSchema).min(1),
});

export type FileEntry = z.infer<typeof FileEntrySchema>;
export type TrackFiles = z.infer<typeof TrackFilesSchema>;
export type Track = z.infer<typeof TrackSchema>;
export type Release = z.infer<typeof ReleaseSchema>;
export type CatalogManifest = z.infer<typeof CatalogManifestSchema>;
