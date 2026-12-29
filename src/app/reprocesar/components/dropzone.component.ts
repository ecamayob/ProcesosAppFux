import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-dropzone',
  standalone: true,
  templateUrl: './dropzone.component.html',
})
export class DropzoneComponent {
  nombre = input('');
  fileSelected = output<File>();
  over = signal(false);

  onDrop(e: DragEvent) {
    e.preventDefault(); this.over.set(false);
    const f = e.dataTransfer?.files?.[0]; if (f) this.fileSelected.emit(f);
  }
  onPick(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]; if (f) this.fileSelected.emit(f);
  }
}
