export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(
  /\/+$/,
  ""
);

/**
 * Prefixa caminhos locais em /public com NEXT_PUBLIC_BASE_PATH (ex.: "/mundo-de-tramas")
 * quando publicado em subpasta estática, mantendo intactas URLs absolutas ou data/blob URLs.
 */
export function withBasePath(path: string): string {
  if (!path) return path;
  if (/^(?:https?:|data:|blob:)/i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!BASE_PATH) return normalized;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}
