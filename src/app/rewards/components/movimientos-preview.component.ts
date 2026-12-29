import { Component, computed, inject } from '@angular/core';
import { claseEstado } from '../interfaces/estados-orden';
import { RewardsService } from '../services/rewards.service';

@Component({
  selector: 'app-movimientos-preview',
  standalone: true,
  templateUrl: './movimientos-preview.component.html',
})
export class MovimientosPreviewComponent {
  svc = inject(RewardsService);
  clase = claseEstado;
  columnas = ['Acción', 'movimientosBeneficioId', 'OrderId', 'CustomerId', 'PuntosOrderId', 'FechaRegistro', 'OrderStatusId', 'ingresoBeneficioId'];
  nuevos = computed(() => this.svc.movsPreview().filter(m => m.accion === 'Registrar').length);
  actualizar = computed(() => this.svc.movsPreview().filter(m => m.accion === 'Actualizar').length);
}
