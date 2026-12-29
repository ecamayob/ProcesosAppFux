import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from '../reprocesar/interfaces/registro.interface';

/** Token en memoria (no localStorage) para reducir riesgo ante XSS.
 *  Ideal: cookie HttpOnly+Secure+SameSite emitida por el backend. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private _token = signal<string | null>(null);
  private _user = signal<Usuario | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());

  setSession(token: string, user: Usuario) { this._token.set(token); this._user.set(user); }
  token() { return this._token(); }
  hasAnyRole(roles: string[]) { return !!this._user()?.roles.some(r => roles.includes(r)); }
  logout() { this._token.set(null); this._user.set(null); }
}
