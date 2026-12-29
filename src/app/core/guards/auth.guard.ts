import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';

export const authGuard: CanActivateFn = () =>
  inject(AuthService).isAuthenticated() ? true : inject(Router).createUrlTree(['/login']);

/** Uso: data: { roles: ['admin','soporte'] } */
export const roleGuard: CanActivateFn = (route) => {
  const roles = (route.data['roles'] as string[]) ?? [];
  return !roles.length || inject(AuthService).hasAnyRole(roles) ? true : inject(Router).createUrlTree(['/forbidden']);
};
