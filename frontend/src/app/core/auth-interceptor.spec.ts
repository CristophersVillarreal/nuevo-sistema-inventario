import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { Auth } from './auth';
import { proveedoresDePrueba, tokenDePrueba } from '../testing';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let cliente: HttpClient;
  let auth: Auth;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: proveedoresDePrueba });
    http = TestBed.inject(HttpTestingController);
    cliente = TestBed.inject(HttpClient);
    auth = TestBed.inject(Auth);
    const p = auth.iniciarSesion('admin', 'clave');
    http.expectOne('http://localhost:8080/api/auth/login').flush({ token: tokenDePrueba(), usuario: 'admin', rol: 'ADMIN', nombre: '', apellidos: '', foto: '' });
    await p;
  });

  afterEach(() => http.verify());

  it('agrega Authorization: Bearer <token> a las peticiones', () => {
    cliente.get('http://localhost:8080/api/productos').subscribe();
    const req = http.expectOne('http://localhost:8080/api/productos');
    expect(req.request.headers.get('Authorization')).toMatch(/^Bearer /);
    req.flush([]);
  });

  it('ante un 401 cierra la sesión y navega al login', () => {
    const router = TestBed.inject(Router);
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    cliente.get('http://localhost:8080/api/productos').subscribe({ error: () => {} });
    http.expectOne('http://localhost:8080/api/productos').flush({ mensaje: 'El token expiró' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.autenticado()).toBe(false);
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });
});
