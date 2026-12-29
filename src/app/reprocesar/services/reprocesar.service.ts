import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import * as XLSX from 'xlsx';
import { environment } from '../../../environments/environment';
import { parseOrderId } from '../../core/utils/sanitize';
import { RegistroReproceso, ResultadoProceso } from '../interfaces/registro.interface';

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_FILAS = 5000;

@Injectable({ providedIn: 'root' })
export class ReprocesarService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/ReprocesarSapDian`;

  readonly orderIds = signal<number[]>([]);
  readonly nombreArchivo = signal('');
  readonly registros = signal<RegistroReproceso[]>([]);
  readonly procesados = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly puedeProcesar = computed(() => this.orderIds().length > 0 && !this.cargando());
  readonly errores = signal(0);

  // Selector de sistema a reprocesar
  readonly sistema = signal<'SAP' | 'DIAN'>('SAP');

  // Filtros de texto (contiene, sin distinguir mayúsculas)
  readonly filtroOrderId = signal('');
  readonly filtroSap = signal('');
  readonly filtroDian = signal('');
  readonly hayFiltros = computed(() => !!(this.filtroOrderId() || this.filtroSap() || this.filtroDian()));

  readonly filtrados = computed(() => {
    const o = this.filtroOrderId(), s = this.filtroSap(), d = this.filtroDian();
    if (!o && !s && !d) return this.registros();
    return this.registros().filter(r =>
      String(r.orderid).includes(o) &&
      (r.xmlRetornoSAP ?? '').toLowerCase().includes(s) &&
      (r.xmlRetornoDIAN ?? '').toLowerCase().includes(d));
  });

  setFiltro(k: 'filtroOrderId' | 'filtroSap' | 'filtroDian', v: string) {
    this[k].set(v.replace(/[<>]/g, '').trim().toLowerCase().slice(0, 100));
  }
  limpiarFiltros() { this.filtroOrderId.set(''); this.filtroSap.set(''); this.filtroDian.set(''); }

  /** Lee la columna A (OrderId). Valida extensión, tamaño y formato. */
  async importarExcel(file: File) {
    this.error.set(null);
    if (!/\.xlsx?$/i.test(file.name)) return this.error.set('Solo se permiten archivos .xlsx o .xls');
    if (file.size > MAX_BYTES) return this.error.set('El archivo supera 5 MB');

    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1 });
    const ids = [...new Set(rows.map(r => parseOrderId(r[0])).filter((n): n is number => n !== null))];
    if (!ids.length) return this.error.set('No se encontraron OrderId válidos en la columna A');
    if (ids.length > MAX_FILAS) return this.error.set(`Máximo ${MAX_FILAS} registros por carga`);

    this.orderIds.set(ids);
    this.nombreArchivo.set(file.name);
  }

  /** El backend inserta en la tabla de BD y devuelve el conteo. */
  procesar() {
    this.cargando.set(true); this.error.set(null);
    this.http.post<ResultadoProceso>(`${this.api}/procesar`, { orderIds: this.orderIds(), sistema: this.sistema() }).subscribe({
      next: r => {
        this.procesados.set(r.procesados);
        this.cargando.set(false);
      },
      error: () => { this.error.set('No se pudo procesar. Intenta de nuevo.'); this.cargando.set(false); },
    });
  }

  consultar() {
    this.cargando.set(true);
    this.error.set(null);
    this.http.get<RegistroReproceso[]>(`${this.api}/consultar`).subscribe({
      next: d => {
        this.registros.set(d);
        this.cargando.set(false);
        this.calcularErrores();
        this.procesados.set(d.length);
      },
      error: () => { this.error.set('No se pudo consultar los datos.'); this.cargando.set(false); },
    });
  }
  calcularErrores() {
    const sistema = this.sistema();
    const cantidadErrores = this.registros().reduce((count, r) => {
      const xml = sistema === "DIAN" ? r.xmlRetornoDIAN : r.xmlRetornoSAP;
      const xmlLower = (xml ?? "").toLowerCase();
      const tieneError = xmlLower.includes("error") || xmlLower.includes("timeout");
      return tieneError ? count + 1 : count;
    }, 0);
    this.errores.set(cantidadErrores);
  }

  // ---- Exportación acumulativa: cada hoja guarda una copia de la grilla al momento de agregarla ----
  readonly hojasDisponibles = ['SAP', 'DIAN', 'DIAN DOBLE', 'DIAN DANE'] as const;
  readonly hojas = signal<Record<string, RegistroReproceso[]>>({});
  readonly hojasAgregadas = computed(() => Object.keys(this.hojas()));

  /** Agrega las hojas nuevas (las ya agregadas se ignoran) y descarga el Excel con TODAS las hojas acumuladas. */
  // nuevas son los nombres de las hojas  ['SAP', 'DIAN']
  agregarHojas(nuevas: string[]) {
    const permitidas = this.hojasDisponibles as readonly string[];
    const validas = nuevas.filter(n => permitidas.includes(n) && !(n in this.hojas()));
    if (validas.length) {
      const datos = this.registros().map(r => ({ ...r }));
      this.hojas.update(h => {
        const c = { ...h };
        validas.forEach(n => (c[n] = datos));
        return c;
      });
    }
  }

  descargarHojas(nuevas: string[]) {

    const wb = XLSX.utils.book_new();
    Object.entries(this.hojas()).forEach(([n, rows]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), n));
    if (!wb.SheetNames.length) return;
    XLSX.writeFile(wb, `reproceso_sap_dian_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  limpiarHojas() { this.hojas.set({}); }


}
