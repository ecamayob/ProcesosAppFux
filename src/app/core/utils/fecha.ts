/** '2026-11-20 00:00:00.000' o '20/11/2026 00:00:00' -> '20/11/2026' */
export function soloFecha(v: unknown): string {
  const s = String(v ?? '').trim();
  if (!s) return '';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return s.split(/[ T]/)[0];
}

/** Convierte a 'yyyy-MM-dd' (formato de <input type="date">). Acepta yyyy-MM-dd o dd/MM/yyyy. */
export function aIso(v: unknown): string {
  const s = String(v ?? '').trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return dmy ? `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}` : '';
}
