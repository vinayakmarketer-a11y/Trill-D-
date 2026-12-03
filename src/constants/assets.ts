const bundledImageModules = import.meta.glob<string>(
  '../assets/images/*.{jpg,jpeg,png,webp,svg}',
  { eager: true, import: 'default' }
);

const exactAssetMap = new Map<string, string>();
const lowerFileMap = new Map<string, string>();

for (const [modulePath, resolvedUrl] of Object.entries(bundledImageModules)) {
  const filename = modulePath.split('/').pop() || modulePath;
  const canonicalSrcPath = `/src/assets/images/${filename}`;
  exactAssetMap.set(modulePath, resolvedUrl);
  exactAssetMap.set(canonicalSrcPath, resolvedUrl);
  exactAssetMap.set(filename, resolvedUrl);
  lowerFileMap.set(filename.toLowerCase(), resolvedUrl);
}

/**
 * Resolves any image reference (e.g. "/src/assets/images/foo.jpg", "/images/foo.jpg",
 * or "foo.jpg", case-insensitively) to Vite's fingerprinted production asset URL.
 */
export function resolveAssetUrl(input?: string | null): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }

  const cleanPath = trimmed.split('?')[0].split('#')[0];
  const direct = exactAssetMap.get(cleanPath);
  if (direct) return direct;

  const filename = cleanPath.split('/').pop() || cleanPath;
  const byFile = exactAssetMap.get(filename) || lowerFileMap.get(filename.toLowerCase());
  return byFile || trimmed;
}
