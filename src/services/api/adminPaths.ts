export function adminPath(base: string, id: string, suffix = ''): string {
  return `${base}/${encodeURIComponent(id)}${suffix}`;
}

export function withQuery(path: string, params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}
