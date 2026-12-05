export function resolveAssetUrl(path: string): string {
  if (!path) return path;
  if (
    path.startsWith('data:') ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('blob:')
  ) {
    return path;
  }
  const clean = path.replace(/^(\.\/|\/)+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
