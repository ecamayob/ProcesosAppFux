import { Component, computed, inject, output, signal } from '@angular/core';
import { ReprocesarService } from '../services/reprocesar.service';

@Component({
  selector: 'app-export-modal',
  standalone: true,
  templateUrl: './export-modal.component.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class ExportModalComponent {
  svc = inject(ReprocesarService);
  closed = output<void>();
  seleccion = signal<string[]>([]);

  sinDatos = computed(() => this.seleccion().length > 0 && this.svc.filtrados().length === 0);
  puedeAgregar = computed(() =>
    !this.sinDatos() && (this.seleccion().length > 0 || this.svc.hojasAgregadas().length > 0));
  puedeDescargar = computed(() =>
    this.svc.hojasAgregadas().length > 0);
  resumen = computed(() => {
    const n = this.svc.hojasAgregadas().length;
    if (n === 0) return 'Aún no hay hojas agregadas al Excel';
    return n === 1 ? 'Se agregó 1 hoja al Excel' : `Se agregaron ${n} hojas al Excel`;
  });

  esAgregada(n: string) {
    return this.svc.hojasAgregadas().includes(n);
  }
  esSel(n: string) {
    return this.seleccion().includes(n);
  }
  toggle(nomHoja: string) {
    if (this.esAgregada(nomHoja))
      return;
    // selecccion solo tiene los nombres de las hojas
    this.seleccion.update(s => (s.includes(nomHoja) ? s.filter(x => x !== nomHoja) : [...s, nomHoja]));
  }
  agregar() {
    if (!this.puedeAgregar()) return;

    this.svc.agregarHojas(this.seleccion());
    this.seleccion.set([]);
  }
  descargar() {
    if (!this.puedeDescargar()) return;
    this.svc.descargarHojas(this.seleccion());
    this.seleccion.set([]);
    this.closed.emit();
  }

  limpiar() { this.svc.limpiarHojas(); this.seleccion.set([]); }
}
