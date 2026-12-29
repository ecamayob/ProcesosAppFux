import { Component, computed, inject, signal } from '@angular/core';
import { SidebarComponent } from '../../reprocesar/components/sidebar.component';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { ErrorCampo, Fila, GridCol, RewardsGridComponent } from '../components/rewards-grid.component';
import { Accion, Movimiento, Orden, Periodo } from '../interfaces/rewards.interface';
import { RewardsService } from '../services/rewards.service';
import { RegalosPreviewComponent } from '../components/regalos-preview.component';
import { MovimientosPreviewComponent } from '../components/movimientos-preview.component';
import { PasarPuntosPreviewComponent } from '../components/pasar-puntos-preview.component';

interface Pendiente { titulo: string; mensaje: string; peligro: boolean; ok: () => void; detalle?: 'regalos' | 'movimientos' | 'pasar-puntos'; conPeriodo?: boolean; }
interface AccionBtn { id: Accion; label: string; ok: string; usaPeriodo?: boolean; }

@Component({
  selector: 'app-rewards-page',
  standalone: true,
  imports: [SidebarComponent, RewardsGridComponent, ConfirmDialogComponent, RegalosPreviewComponent, MovimientosPreviewComponent, PasarPuntosPreviewComponent],
  templateUrl: './rewards-page.component.html',
})
export class RewardsPageComponent {
  svc = inject(RewardsService);
  pendiente = signal<Pendiente | null>(null);

  /** Colores por ingresoBeneficioId (en orden de aparición en PERIODO): verde, ámbar, violeta... */
  private readonly paleta = [
    'border-emerald-500 bg-emerald-100 text-emerald-800',
    'border-amber-500 bg-amber-100 text-amber-800',
    'border-violet-500 bg-violet-100 text-violet-800',
    'border-rose-500 bg-rose-100 text-rose-800',
    'border-cyan-500 bg-cyan-100 text-cyan-800',
    'border-lime-600 bg-lime-100 text-lime-800',
  ];
  colorMap = computed(() => {
    const m = new Map<number, string>();
    this.svc.periodos().forEach(p => {
      if (!m.has(p.ingresoBeneficioId)) m.set(p.ingresoBeneficioId, this.paleta[m.size % this.paleta.length]);
    });
    return m;
  });
  /** utilizadoBeneficio debe ser múltiplo de 60 (3x1) o de 80 (4x1). */
  validarPeriodo = (d: Record<string, string>): ErrorCampo | null => {
    const raw = (d['utilizadoBeneficio'] ?? '').trim();
    const ut = Number(raw);
    const tipo = this.svc.tipo().id;
    const m = tipo === 4 ? 80 : 60;
    if (raw === '' || isNaN(ut) || ut < 0 || ut % m !== 0) {
      return {
        campo: 'utilizadoBeneficio',
        mensaje: `utilizadoBeneficio debe ser múltiplo de ${m} para ${tipo} (ej.: ${m}, ${m * 2}, ${m * 3}).`
      };
    }
    return null;
  };
  /** actualBeneficio = acumulado - utilizado; regaloAcumulado = utilizado / (60 en 3x1, 80 en 4x1) */
  calcPeriodo = (d: Record<string, string>): Record<string, string> => {
    const ac = Number(d['acumuladoBeneficio']), ut = Number(d['utilizadoBeneficio']);
    if (!d['acumuladoBeneficio'] || !d['utilizadoBeneficio'] || isNaN(ac) || isNaN(ut)) return {};
    const divisor = this.svc.tipo().id === 4 ? 80 : 60;
    return { actualBeneficio: String(ac - ut), regaloAcumulado: String(Math.floor(ut / divisor)) };
  };

  acciones: AccionBtn[] = [
    { id: 'registrar-movimientos', label: 'Registrar Movimientos', ok: 'Movimientos registrados' },
    { id: 'actualizar-puntos', label: 'Actualizar Puntos', ok: 'Puntos del periodo actualizados', usaPeriodo: true },
  ];
  crear: AccionBtn = { id: 'crear-periodo', label: 'Crear periodo', ok: 'Periodo creado' };

  colsOrdenes: GridCol[] = [
    { key: 'ordenes', label: 'Órdenes' },
    { key: 'other2Total', label: 'Other2Total' },
    { key: 'businessVolumeTotal', label: 'BusinessVolumeTotal' },
    { key: 'orderID', label: 'OrderID' },
    { key: 'customerID', label: 'CustomerID' },
    { key: 'orderStatusID', label: 'OrderStatusID', type: 'status' },
    { key: 'orderDate', label: 'OrderDate' },
    { key: 'currencyCode', label: 'CurrencyCode' },
    { key: 'orderTypeID', label: 'OrderTypeID' },
    { key: 'firstName', label: 'FirstName' },
    { key: 'lastName', label: 'LastName' },
    { key: 'country', label: 'Country' },
  ];
  colsPeriodos: GridCol[] = [
    { key: 'tipoBenef', label: 'TipoBenef' },
    { key: 'estadoBeneficio', label: 'estado Beneficio', type: 'num' },
    { key: 'ingresoBeneficioId', label: 'ingreso BeneficioId' },
    { key: 'customerId', label: 'CustomerId', editable: true },
    { key: 'fechaInicio', label: 'fechaInicio', type: 'date' },
    { key: 'fechaFin', label: 'fechaFin', type: 'date' },
    { key: 'acumuladoBeneficio', label: 'acumulado Beneficio', editable: true, type: 'num' },
    { key: 'utilizadoBeneficio', label: 'utilizado Beneficio', editable: true, type: 'num' },
    { key: 'actualBeneficio', label: 'actualBeneficio', editable: true, calculada: true, type: 'num' },
    { key: 'regaloAcumulado', label: 'regaloAcumulado', editable: true, calculada: true, type: 'num' },
    { key: 'nTopeCompra', label: 'nTopeCompra', editable: true },
    { key: 'usuarioCreacion', label: 'UsuarioCreacion' },
    { key: 'fechaCreacion', label: 'FechaCreacion' },
  ];
  colsMovimientos: GridCol[] = [
    { key: 'movimientosBeneficioId', label: 'MovimientosBeneficioId' },
    { key: 'ingresoBeneficioId', label: 'ingresoBeneficioId', editable: true, type: 'num' },
    { key: 'orderId', label: 'OrderId' },
    { key: 'customerId', label: 'CustomerId', editable: true },
    { key: 'puntosOrderId', label: 'PuntosOrderId', type: 'num' },
    { key: 'puntosUtilizados', label: 'PuntosUtilizados', editable: true, type: 'num' },
    { key: 'fechaRegistro', label: 'FechaRegistro' },
    { key: 'tipoTransaccion', label: 'TipoTransaccion', editable: true },
    { key: 'orderStatusId', label: 'OrderStatusId', editable: true, type: 'status' },
    { key: 'nProcesado', label: 'nProcesado', editable: true, type: 'num' },
    { key: 'usuarioCreacion', label: 'UsuarioCreacion' },
    { key: 'fechaCreacion', label: 'FechaCreacion' },
    { key: 'usuarioModificacion', label: 'UsuarioModificacion' },
    { key: 'fechaModificacion', label: 'FechaModificacion' },
  ];

  // Los arrays tipados se pasan a la grilla genérica (solo lectura de campos)
  ordenes = (): Fila[] => this.svc.ordenes() as Orden[];
  periodos = (): Fila[] => this.svc.periodos() as Periodo[];
  movimientos = (): Fila[] => this.svc.movimientos() as Movimiento[];

  pedir(a: AccionBtn) {
    const detalle = a.id === 'actualizar-puntos' ? 'regalos' : a.id === 'registrar-movimientos' ? 'movimientos' : undefined;
    if (detalle === 'regalos') this.svc.cargarPreviewRegalos();
    if (detalle === 'movimientos') this.svc.cargarPreviewMovimientos();

    const periodo = a.usaPeriodo ? this.svc.periodoSel() ?? undefined : undefined;
    const ingresoBenefID = this.svc.periodoNoVigente() ? periodo : 0;
    this.pendiente.set({
      detalle, conPeriodo: a.usaPeriodo, titulo: a.label, peligro: false,
      mensaje: `Se ejecutará "${a.label}" para el CustomerID ${this.svc.customerId()} (${this.svc.tipo().descripcion})` + (ingresoBenefID ? `, periodo ${ingresoBenefID}.` : '.'),
      ok: () => this.svc.ejecutar(a.id, a.ok, ingresoBenefID),
    });
  }
  pedirPasarPuntos() {
    this.svc.resetTraspaso();
    this.pendiente.set({
      detalle: 'pasar-puntos', titulo: 'Pasar puntos', peligro: false,
      mensaje: `Se pasarán puntos del antiguo al nuevo periodo del CustomerID ${this.svc.customerId()} (${this.svc.tipo().descripcion}).`,
      ok: () => this.svc.pasarPuntosAlNuevoPeriodo(),
    });
  }
  pedirEliminar(rec: 'periodos' | 'movimientos', id: number) {
    this.pendiente.set({
      titulo: 'Eliminar registro', peligro: true,
      mensaje: `Se eliminará el registro ${id}. Esta acción no se puede deshacer.`,
      ok: () => this.svc.eliminar(rec, id),
    });
  }
  /** Con detalle, solo se puede confirmar cuando la vista previa terminó de cargar. */
  bloqueado(p: Pendiente) {
    if (p.detalle === 'regalos') return this.svc.regalosEstado() !== 'listo';
    if (p.detalle === 'movimientos') return this.svc.movsEstado() !== 'listo';
    if (p.detalle === 'pasar-puntos') return !this.svc.traspasoListo();
    return false;
  }

  confirmar() {
    const p = this.pendiente();
    this.pendiente.set(null);
    p?.ok();
  }

}
