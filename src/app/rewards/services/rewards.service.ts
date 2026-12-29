import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Accion, ConsultaRewards, Movimiento, MovimientoPreview, Orden, Periodo, PreviewRegalos, RegaloCanjeado, TipoBeneficio } from '../interfaces/rewards.interface';

@Injectable({ providedIn: 'root' })
export class RewardsService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/Rewards`;

  readonly customerId = signal('');
  readonly tipo = signal<TipoBeneficio>({ id: 3, descripcion: '3x1' });
  readonly ordenes = signal<Orden[]>([]);
  readonly periodos = signal<Periodo[]>([]);
  readonly movimientos = signal<Movimiento[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly mensaje = signal<string | null>(null);
  readonly puedeConsultar = computed(() => /^\d{1,12}$/.test(this.customerId()) && !this.cargando());

  // Vista previa de regalos canjeados (se muestra en el popup antes de confirmar)
  readonly regalos = signal<RegaloCanjeado[]>([]);
  readonly puntosPeriodo = signal<Periodo | null>(null);
  readonly regalosEstado = signal<'idle' | 'cargando' | 'listo' | 'error'>('idle');

  // Selección única de periodo (por defecto, el vigente: estadoBeneficio = 1)
  readonly periodoSel = signal<number | null>(null);
  readonly periodoSeleccionado = computed(() => this.periodos().find(p => p.ingresoBeneficioId === this.periodoSel()));
  readonly periodoNoVigente = computed(() => { const p = this.periodoSeleccionado(); return !!p && p.estadoBeneficio !== 1; });
  readonly hayVigente = computed(() => this.periodos().some(p => p.estadoBeneficio === 1));

  readonly tipoBeneficio = signal<TipoBeneficio[]>([{ id: 3, descripcion: '3x1' }, { id: 4, descripcion: '4x1' }]);


  seleccionarPeriodo(id: number) { this.periodoSel.set(id); }
  volverAVigente() {
    const v = this.periodos().find(p => p.estadoBeneficio === 1);
    if (v) this.periodoSel.set(v.ingresoBeneficioId);
  }
  /** Conserva la selección si el periodo sigue existiendo; si no, elige el vigente. */
  private ajustarSeleccion(ps: Periodo[]) {
    const actual = this.periodoSel();
    if (actual !== null && ps.some(p => p.ingresoBeneficioId === actual)) return;
    this.periodoSel.set(ps.find(p => p.estadoBeneficio === 1)?.ingresoBeneficioId ?? null);
  }

  // Vista previa de movimientos (popup Registrar Movimientos)
  readonly movsPreview = signal<Movimiento[]>([]);
  readonly movsEstado = signal<'idle' | 'cargando' | 'listo' | 'error'>('idle');
  cargarPreviewMovimientos() {
    this.movsEstado.set('cargando');

    this.http.get<MovimientoPreview>(`${this.api}/obtener-movimientos`, { params: { customerId: this.customerId(), tipo: this.tipo().id } })
      .subscribe({
        next: d => {
          this.movsPreview.set(d.movimientos);
          this.movsEstado.set('listo');
        }, error: () => this.movsEstado.set('error')
      });
  }

  cargarPreviewRegalos() {
    this.regalosEstado.set('cargando');
    const ingresoBeneficioId = this.periodoNoVigente() ? (this.periodoSel() ?? 0) : 0;
    const body = {
      customerId: Number(this.customerId()),
      tipo: this.tipo().id,
      ...(ingresoBeneficioId ? { ingresoBeneficioId } : {})
    };
    this.http.get<PreviewRegalos>(`${this.api}/obtener-puntos`, { params: body })
      .subscribe({
        next: d => {
          this.regalos.set(d.regalos);
          this.puntosPeriodo.set(d.puntosPeriodo[0]);
          this.regalosEstado.set('listo');
        },
        error: () => this.regalosEstado.set('error'),
      });
  }

  setCustomerId(v: string) { this.customerId.set(v.replace(/\D/g, '').slice(0, 12)); }
  setTipo(v: number) {
    this.tipo.set(this.tipoBeneficio().find(t => t.id == v)!);
  }

  // Traspaso de puntos del antiguo al nuevo periodo (popup "Pasar puntos")
  readonly puntosTraspaso = signal('');
  readonly divisor = computed(() => (this.tipo().id === 4 ? 80 : 60));
  readonly errorPuntos = computed(() => {
    const v = this.puntosTraspaso();
    if (v === '') return 'Ingresa los puntos a pasar.';
    const n = Number(v);
    if (!/^\d+$/.test(v) || n <= 0) return 'Ingresa un número entero mayor a 0.';
    const m = this.divisor();
    if (n % m !== 0) return `Los puntos deben ser múltiplo de ${m} para ${this.tipo()} (ej.: ${m}, ${m * 2}, ${m * 3}).`;
    return null;
  });
  /** Puntos válidos y un periodo destino seleccionado. */
  readonly traspasoListo = computed(() => !this.errorPuntos() && this.periodoSel() !== null);

  setPuntosTraspaso(v: string) { this.puntosTraspaso.set(v.replace(/\D/g, '').slice(0, 9)); }
  resetTraspaso() { this.puntosTraspaso.set(''); }

  /** Crea el movimiento con los puntos en el periodo seleccionado (el nuevo). */
  pasarPuntosAlNuevoPeriodo() {
    const id = this.periodoSel();
    if (id === null || !this.traspasoListo()) return;
    const body = { customerId: Number(this.customerId()), tipo: this.tipo().id, ingresoBeneficioId: id, puntos: Number(this.puntosTraspaso()) };
    this.run(
      this.http.post(`${this.api}/pasar-puntos`, body),
      (res: any) => {
        const mensajeFinal = res?.msg || 'Puntos pasados al nuevo periodo';
        this.mensaje.set(mensajeFinal);
        this.resetTraspaso();
        this.consultar();
      }
    );
  }

  private run<T>(obs: Observable<T>, ok: (r: T) => void, msg?: string) {
    this.cargando.set(true); this.error.set(null); this.mensaje.set(null);
    obs.subscribe({
      next: r => {
        this.cargando.set(false);
        ok(r);
        if (msg) this.mensaje.set(msg);
      },
      error: () => { this.cargando.set(false); this.error.set('No se pudo completar la operación. Intenta de nuevo.'); },
    });
  }

  consultar() {
    if (!this.puedeConsultar()) return;
    this.run(
      this.http.get<ConsultaRewards>(`${this.api}/consultar`, { params: { customerId: this.customerId(), tipo: this.tipo().id } }),
      d => {
        this.ordenes.set(d.Ordenes);
        this.periodos.set(d.Periodos);
        this.movimientos.set(d.Movimientos);
        this.ajustarSeleccion(d.Periodos);
      });
  }

  /** Registrar movimientos, actualizar puntos, crear periodo. El backend ejecuta la lógica en BD. */
  ejecutar(accion: Accion, msg: string, ingresoBeneficioId?: number) {
    const body = {
      customerId: Number(this.customerId()),
      tipo: this.tipo().id,
      ...(ingresoBeneficioId ? { ingresoBeneficioId } : {})
    };
    this.run(this.http.post(`${this.api}/${accion}`, body),
      () => this.consultar(), msg);
  }

  guardar(rec: 'periodos' | 'movimientos', id: number, cambios: Record<string, string | number>) {
    cambios["tipo"] = this.tipo().id;
    this.run(this.http.put(`${this.api}/${rec}/${id}`, cambios), () => this.consultar(), 'Registro actualizado');
  }

  eliminar(rec: 'periodos' | 'movimientos', id: number) {
    const customerID = this.customerId();
    this.run(this.http.delete(`${this.api}/${rec}/${id}`, {
      params: { customerID }
    }), () => this.consultar(), 'Registro eliminado');
  }
}
