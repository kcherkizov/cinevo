// CINEVO provider registry: only explicitly authorized streams.
export function createAggregator(providers) {
  return async function resolve(query) {
    const title = String(query.title || '').trim().toLowerCase();
    if (!title && !query.tmdbId && !query.kinopoiskId) return [];
    const results = await Promise.allSettled(providers.map(p => Promise.resolve().then(() => p.resolve(query))));
    const seen = new Set();
    return results.flatMap(r => r.status === 'fulfilled' && Array.isArray(r.value) ? r.value : []).filter(v => {
      if (!v || !v.license || !v.source || typeof v.url !== 'string') return false;
      try { if (new URL(v.url).protocol !== 'https:' || new URL(v.source).protocol !== 'https:') return false; } catch { return false; }
      if (seen.has(v.url)) return false;
      seen.add(v.url); return true;
    });
  };
}
export const openLibrary = {
  async resolve(query) {
    const response = await fetch('https://kcherkizov.github.io/cinevo/library.json');
    if (!response.ok) throw new Error('Library unavailable');
    const items = await response.json();
    const title = String(query.title || '').trim().toLowerCase();
    if (!title || query.type === 'tv') return [];
    return items.filter(x => x.name.toLowerCase() === title && (!query.year || String(x.year) === String(query.year)) && x.license).map(x => ({
      title:x.name,url:x.url,source:x.source,license:x.license,credit:x.credit,provider:'Open Library',quality:'auto'
    }));
  }
};
export const resolve = createAggregator([openLibrary]);
