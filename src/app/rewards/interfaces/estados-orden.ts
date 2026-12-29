export const ESTADOS_ORDEN = [
  { id: 0, descripcion: 'Incomplete' },
  { id: 1, descripcion: 'Pending' },
  { id: 2, descripcion: 'CC Declined' },
  { id: 3, descripcion: 'ACH Declined' },
  { id: 4, descripcion: 'Cancelled' },
  { id: 5, descripcion: 'CC Pending' },
  { id: 6, descripcion: 'ACH Pending' },
  { id: 7, descripcion: 'Accepted' },
  { id: 8, descripcion: 'Printed' },
  { id: 9, descripcion: 'Shipped' },
  { id: 10, descripcion: 'Pending Inventory' },
] as const;

/** Color de la etiqueta según el estado: verde (completado), rojo (cancelado), ámbar (rechazado), gris (resto). */
export function claseEstado(v: string | number | null): string {
  const n = Number(v);
  if (n === 8 || n === 9) return 'bg-emerald-600';
  if (n === 4) return 'bg-red-600';
  if (n === 2 || n === 3) return 'bg-amber-500';
  return 'bg-slate-500';
}
