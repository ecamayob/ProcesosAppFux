import { Component, output } from '@angular/core';
import { ESTADOS_ORDEN, claseEstado } from '../interfaces/estados-orden';

@Component({
  selector: 'app-status-info-dialog',
  standalone: true,
  templateUrl: './status-info-dialog.component.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class StatusInfoDialogComponent {
  estados = ESTADOS_ORDEN;
  clase = claseEstado;
  closed = output<void>();
}
