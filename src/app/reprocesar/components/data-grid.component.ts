import { Component, computed, effect, input, signal } from '@angular/core';
import { RegistroReproceso } from '../interfaces/registro.interface';

interface Col { key: keyof RegistroReproceso; label: string; cls?: string; kind?: 'text' | 'badge' | 'clip' | 'wrap'; }

@Component({
  selector: 'app-data-grid',
  standalone: true,
  templateUrl: './data-grid.component.html',
})
export class DataGridComponent {
  rows = input<RegistroReproceso[]>([]);
  readonly pageSize = 10;
  constructor() { effect(() => { this.rows(); this.page.set(1); }, { allowSignalWrites: true }); } // al filtrar vuelve a la página 1
  page = signal(1);
  pages = computed(() => Math.max(1, Math.ceil(this.rows().length / this.pageSize)));
  view = computed(() => this.rows().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize));
  from = computed(() => (this.rows().length ? (this.page() - 1) * this.pageSize + 1 : 0));
  to = computed(() => Math.min(this.page() * this.pageSize, this.rows().length));

  /** Cada columna define su ancho mínimo para que la tabla haga scroll horizontal dentro de su contenedor. */
  columns: Col[] = [
    { key: 'orderid', label: 'OrderId', cls: 'min-w-24 font-medium' },
    { key: 'anoAprobacionRes', label: 'Año aprob.', cls: 'min-w-20' },
    { key: 'fechaExpedicion', label: 'Expedición', cls: 'min-w-28' },
    { key: 'fechaVencimiento', label: 'Vencimiento', cls: 'min-w-28' },
    { key: 'numAprobacionRes', label: 'Núm. aprobación', cls: 'min-w-40' },
    { key: 'fechalmpresion', label: 'Impresión', cls: 'min-w-40' },
    { key: 'prefijo', label: 'Prefijo', cls: 'min-w-20' },
    { key: 'numFactura', label: 'Factura', cls: 'min-w-24' },
    { key: 'customerID', label: 'Cliente ID', cls: 'min-w-24' },
    { key: 'firstName', label: 'Nombre', cls: 'min-w-32' },
    { key: 'lastName', label: 'Apellido', cls: 'min-w-32' },
    { key: 'xmlRetornoDIAN', label: 'Retorno DIAN', cls: 'min-w-64 max-w-64', kind: 'badge' },
    { key: 'xmlRetornoSAP', label: 'Retorno SAP', cls: 'min-w-64 max-w-64', kind: 'badge' },
    { key: 'address1', label: 'Dirección 1', cls: 'min-w-64 max-w-64', kind: 'wrap' },
    { key: 'address2', label: 'Dirección 2', cls: 'min-w-36' },
    { key: 'address3', label: 'Dirección 3', cls: 'min-w-32' },
    { key: 'city', label: 'Ciudad', cls: 'min-w-36' },
    { key: 'state', label: 'Estado', cls: 'min-w-20' },
    { key: 'zip', label: 'Zip', cls: 'min-w-20' },
    { key: 'country', label: 'Country', cls: 'min-w-20' },
  ];

  cell(r: RegistroReproceso, k: keyof RegistroReproceso) { return r[k] ?? ''; }
  go(p: number) { this.page.set(Math.min(Math.max(1, p), this.pages())); }
}
