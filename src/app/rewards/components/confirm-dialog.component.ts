import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
  host: { '(document:keydown.escape)': 'cancelled.emit()' },
})
export class ConfirmDialogComponent {
  titulo = input.required<string>();
  mensaje = input.required<string>();
  peligro = input(false);
  /** 'lg' para popups con contenido adicional (tablas). */
  ancho = input<'sm' | 'lg'>('sm');
  deshabilitado = input(false);
  textoConfirmar = input('Confirmar');
  confirmed = output<void>();
  cancelled = output<void>();
}
