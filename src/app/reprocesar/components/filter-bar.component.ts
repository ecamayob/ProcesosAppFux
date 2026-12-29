import { Component, inject } from '@angular/core';
import { ReprocesarService } from '../services/reprocesar.service';

type FiltroKey = 'filtroOrderId' | 'filtroSap' | 'filtroDian';

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  templateUrl: './filter-bar.component.html',
})
export class FilterBarComponent {
  svc = inject(ReprocesarService);
  onInput(k: FiltroKey, e: Event) { this.svc.setFiltro(k, (e.target as HTMLInputElement).value); }
}
