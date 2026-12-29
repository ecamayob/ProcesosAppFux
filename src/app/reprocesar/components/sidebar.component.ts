import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  items = [
    { label: 'Dashboard', link: '/dashboard' },
    { label: 'Reprocesar SAP - DIAN', link: '/reprocesar' },
    { label: 'Rewards', link: '/rewards' },
  /*  { label: 'Calendar', link: '/calendar' },
    { label: 'Reports', link: '/reports' },
    { label: 'Settings', link: '/settings' },*/
  ];
}
