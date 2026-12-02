import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Auth } from './auth';
import { proveedoresDePrueba, tokenDePrueba } from '../testing';

describe('Servicio Auth (sesión con JWT)', () => {
  let auth: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: proveedoresDePrueba });
    auth = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('login correcto: guarda el token y los datos en sessionStorage', async () => {
    const promesa = auth.iniciarSesion('admin', 'clave');
    const req = http.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.body).toEqual({ username: 'admin', password: 'clave' });
    req.flush({ token: tokenDePrueba(), tipo: 'Bearer', expiraEnSegundos: 28800, usuario: 'admin', rol: 'ADMIN', nombre: 'Ana', apellidos: 'Ruiz', foto: '' });

    expect(await promesa).toBe(true);
    expect(auth.autenticado()).toBe(true);
    expect(auth.esAdmin()).toBe(true);
    expect(sessionStorage.getItem('laesquina.sesion')).toContain('"usuario":"admin"');
  });

  it('login incorrecto (401): devuelve false y no deja sesión', async () => {
    const promesa = auth.iniciarSesion('admin', 'mala');
    http.expectOne('http://localhost:8080/api/auth/login').flush({ mensaje: 'Usuario o contraseña incorrectos' }, { status: 401, statusText: 'Unauthorized' });
    expect(await promesa).toBe(false);
    expect(auth.autenticado()).toBe(false);
  });

  it('un token vencido no se envía y cierra la sesión', async () => {
    const promesa = auth.iniciarSesion('admin', 'clave');
    http.expectOne('http://localhost:8080/api/auth/login').flush({ token: tokenDePrueba(-60), usuario: 'admin', rol: 'ADMIN', nombre: '', apellidos: '', foto: '' });
    await promesa;
    expect(auth.obtenerToken()).toBeNull();
    expect(auth.autenticado()).toBe(false);
  });
});
