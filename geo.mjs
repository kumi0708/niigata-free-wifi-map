export const normalize = (value) => value.normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s‐‑–—−-]+/g, '');
export function matches(facility, query) {
  const haystack = [facility.name,facility.address,facility.ssid].map(normalize).join(' ');
  return query.trim().split(/\s+/u).every((term) => haystack.includes(normalize(term)));
}
export function distanceKm(a,b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat-a.lat)*rad/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1,h)));
}
