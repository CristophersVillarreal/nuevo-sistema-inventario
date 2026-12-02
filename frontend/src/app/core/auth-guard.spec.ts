import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth-guard';
import { rolGuard } from './rol-guard';
import { Auth } from './auth';
import { proveedoresDePrueba } from '../testing';

describe('Guards de rutas', () => {
  const ejecutar = (guard: any, data: any = {}) =>
    TestBed.runInInjectionContext(() => guard({ data } as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: proveedoresDePrueba });
  });

  it('authGuard: sin sesión redirige al login', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    expect(ejecutar(authGuard)).toBe(false);
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });

  it('authGuard: con sesión permite el acceso', () => {
    TestBed.inject(Auth).autenticado.set(true);
    expect(ejecutar(authGuard)).toBe(true);
  });

  it('rolGuard: un OPERADOR no entra a una ruta de ADMIN (vuelve al Panel)', () => {
    TestBed.inject(Auth).rol.set('OPERADOR');
    const resultado = ejecutar(rolGuard, { rol: 'ADMIN' }) as UrlTree;
    expect(resultado.toString()).toBe('/dashboard/panel');
  });

  it('rolGuard: un ADMIN entra a la ruta de ADMIN', () => {
    TestBed.inject(Auth).rol.set('ADMIN');
    expect(ejecutar(rolGuard, { rol: 'ADMIN' })).toBe(true);
  });
});
