import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'reprocesar',
    //canActivate: [authGuard, roleGuard],
    //data: { roles: ['admin', 'soporte'] },
    loadComponent: () => import('./reprocesar/pages/reprocesar-page.component').then(m => m.ReprocesarPageComponent),
  },
   {
    path: 'rewards',
    //canActivate: [authGuard, roleGuard],
    //data: { roles: ['admin', 'soporte'] },
    loadComponent: () => import('./rewards/pages/rewards-page.component').then(m => m.RewardsPageComponent),
  },
  // TODO: crear /login y /forbidden
  { path: '', pathMatch: 'full', redirectTo: 'reprocesar' },
];
