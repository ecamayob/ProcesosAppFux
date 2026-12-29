import { Component, inject } from '@angular/core';
import { RewardsService } from '../services/rewards.service';

@Component({
  selector: 'app-regalos-preview',
  standalone: true,
  templateUrl: './regalos-preview.component.html',
})
export class RegalosPreviewComponent {
  svc = inject(RewardsService);
  columnas = ['Tipo', 'nCodDescuentos', 'OrderID','Fecha creación', 'ItemID', 'ItemCode',  'Usuario'];

}
