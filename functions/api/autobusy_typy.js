// Druh vozu podle evidenčního čísla PID: 'k' kloubový, 's' standardní. Jen vozy s ověřeným typem; ostatní doplní Golemio API (autobusy.js).
export const TYPY = {
  1581: 's',   // Iveco Urbanway 12M (ČSAD POLKOST)
  1582: 's',   // Iveco Crossway LE LINE 12M
  1595: 's',   // Iveco Crossway LE LINE 12M
  1679: 'k',   // MAN NG 363 Lion's City G
  9131: 's',   // Iveco Crossway LE LINE 12M (ARRIVA CITY)
  9949: 'k',   // SOR NB 18
};
// druh z názvu typu, např. „SOR NB 18“, „Iveco Urbanway 18M“, „MAN NG 363 Lion's City G“, „Mercedes-Benz Citaro G“, „Karosa C 954“ je standardní
export function druhVozu(nazev) {
  if (typeof nazev !== 'string' || !nazev.trim()) return null;
  return /kloub|articul|\bN[BS]G?\s?18\b|\b18\s?M\b|\bNG\s?\d|\bCitaro\s?(C2\s?|NGT\s?)?G\b|\bCity\s?1?8?G\b|\bUrbino\s?18|\bB\s?9[46]1\b|\bC\s?9[46]3\b/i.test(nazev) ? 'k' : 's';
}
