import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';
import { Auth } from '../../core/auth';
import { proveedoresDePrueba } from '../../testing';

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let auth: Auth;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Dashboard], providers: proveedoresDePrueba }).compileComponents();
    auth = TestBed.inject(Auth);
    fixture = TestBed.createComponent(Dashboard);
  });

  const enlaces = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('nav a')).map((a) => a.getAttribute('href'));

  it('el ADMIN ve la opción Usuarios en el menú', () => {
    auth.rol.set('ADMIN');
    fixture.detectChanges();
    expect(enlaces()).toContain('/dashboard/usuarios');
  });

  it('el OPERADOR no ve Usuarios, pero sí Movimientos y Reportes', () => {
    auth.rol.set('OPERADOR');
    fixture.detectChanges();
    expect(enlaces()).not.toContain('/dashboard/usuarios');
    expect(enlaces()).toContain('/dashboard/movimientos');
    expect(enlaces()).toContain('/dashboard/reportes');
  });
});
