export function resolveCsdlAssetUrl(src: string): string {
  if (!src.startsWith('/')) return src;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${src.slice(1)}`;
}
