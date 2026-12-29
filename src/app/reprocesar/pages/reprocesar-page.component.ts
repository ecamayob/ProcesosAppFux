import { Component, inject, signal } from '@angular/core';
import { DataGridComponent } from '../components/data-grid.component';
import { FilterBarComponent } from '../components/filter-bar.component';
import { DropzoneComponent } from '../components/dropzone.component';
import { SidebarComponent } from '../components/sidebar.component';
import { ReprocesarService } from '../services/reprocesar.service';
import { ExportModalComponent } from '../components/export-modal.component';

@Component({
  selector: 'app-reprocesar-page',
  standalone: true,
  imports: [SidebarComponent, DropzoneComponent, DataGridComponent, FilterBarComponent,ExportModalComponent],
  templateUrl: './reprocesar-page.component.html',
})
export class ReprocesarPageComponent {
  svc = inject(ReprocesarService);
   exportOpen = signal(false);
}
