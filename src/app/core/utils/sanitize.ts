/** Limpia texto libre (defensa en profundidad; el backend DEBE validar también). */
export function sanitizeText(v: unknown, max = 200): string {
  return String(v ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>"'`]/g, '')
    .replace(/^[=+\-@]+/, '') // evita inyección de fórmulas al exportar a Excel
    .trim()
    .slice(0, max);
}

/** Solo enteros positivos de 1 a 12 dígitos (OrderId). */
export function parseOrderId(v: unknown): number | null {
  const s = String(v ?? '').trim();
  return /^\d{1,12}$/.test(s) ? Number(s) : null;
}
