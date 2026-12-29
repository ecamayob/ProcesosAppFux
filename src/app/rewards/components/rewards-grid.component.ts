import { Component, computed, input, output, signal } from '@angular/core';
import { claseEstado, ESTADOS_ORDEN } from '../interfaces/estados-orden';
import { StatusInfoDialogComponent } from './status-info-dialog.component';
import { soloFecha } from '../../core/utils/fecha';

export type Fila = Record<string, string | number | null>;
export interface GridCol {
  key: string; label: string; editable?: boolean;
  /** Se muestra en modo edición pero se calcula automáticamente (solo lectura). */
  calculada?: boolean;
  type?: 'text' | 'num' | 'status' | 'date'; cls?: string;
}
export interface ErrorCampo { campo: string; mensaje: string; }

@Component({
  selector: 'app-rewards-grid',
  standalone: true,
  templateUrl: './rewards-grid.component.html',
  imports: [StatusInfoDialogComponent],
})
export class RewardsGridComponent {
  titulo = input.required<string>();
  columns = input.required<GridCol[]>();
  rows = input<Fila[]>([]);
  /** Campo id de la fila. Si es null, la grilla es de solo lectura (sin acciones). */
  idKey = input<string | null>(null);
  /** Recibe el borrador de edición y devuelve los campos derivados a recalcular. */
  calculo = input<((d: Record<string, string>) => Record<string, string>) | null>(null);
  /** Valida el borrador; si devuelve un error, no se permite guardar. */
  validar = input<((d: Record<string, string>) => ErrorCampo | null) | null>(null);
  /** Columna cuyo valor se sombrea con el color asignado a ese id. */
  colorKey = input<string | null>(null);
  colorMap = input<ReadonlyMap<number, string>>(new Map());
  /** Selección única de fila (radio). */
  seleccionable = input(false);
  seleccionId = input<number | null>(null);
  seleccionAlerta = input(false);
  seleccionar = output<number>();
  save = output<{ id: number; cambios: Record<string, string | number> }>();
  remove = output<number>();

  editId = signal<number | null>(null);
  draft = signal<Record<string, string>>({});
  infoAbierto = signal(false);
  private editables = computed(() => this.columns().filter(c => c.editable));
  errorEdicion = computed(() => (this.editId() === null ? null : this.validar()?.(this.draft()) ?? null));

  id(r: Fila) { return Number(r[this.idKey()!]); }
  color(r: Fila, c: GridCol) { return c.key === this.colorKey() ? this.colorMap().get(Number(r[c.key])) : undefined; }
  badge = claseEstado;
   fecha = soloFecha;
  esSel(r: Fila) { return this.seleccionId() === this.id(r); }
  desc(v: string | number | null) { return ESTADOS_ORDEN.find(e => e.id === Number(v))?.descripcion ?? ''; }

  startEdit(r: Fila) {
    const d: Record<string, string> = {};
    this.editables().forEach(c => (d[c.key] = String(r[c.key] ?? '')));
    this.draft.set(d);
    this.editId.set(this.id(r));
  }
  cancel() { this.editId.set(null); }
  setDraft(k: string, e: Event) {
    const v = (e.target as HTMLInputElement).value.replace(/[<>]/g, '');
    this.draft.update(d => { const n = { ...d, [k]: v }; return { ...n, ...(this.calculo()?.(n) ?? {}) }; });
  }
  guardar() {
    const cambios: Record<string, string | number> = {};
    for (const c of this.editables()) {
      const v = (this.draft()[c.key] ?? '').trim();
      if (c.type === 'num') {
        if (v === '' || isNaN(Number(v)))
          return;
        cambios[c.key] = Number(v);
      }
      else cambios[c.key] = v;
    }
    this.save.emit({ id: this.editId()!, cambios });
    this.editId.set(null);
  }

}
