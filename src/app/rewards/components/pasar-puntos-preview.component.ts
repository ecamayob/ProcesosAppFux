import { Component, inject } from '@angular/core';
import { RewardsService } from '../services/rewards.service';
import { soloFecha } from '../../core/utils/fecha';

@Component({
  selector: 'app-pasar-puntos-preview',
  standalone: true,
  templateUrl: './pasar-puntos-preview.component.html',
})
export class PasarPuntosPreviewComponent {
  svc = inject(RewardsService);
  fecha = soloFecha;

  onPuntos(e: Event) {
    const el = e.target as HTMLInputElement;
    this.svc.setPuntosTraspaso(el.value);
    el.value = this.svc.puntosTraspaso(); // descarta letras y símbolos al instante
  }
}
