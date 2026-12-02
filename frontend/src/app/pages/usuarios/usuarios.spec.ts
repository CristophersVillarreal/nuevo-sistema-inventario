import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Usuarios } from './usuarios';
import { proveedoresDePrueba } from '../../testing';

describe('Usuarios', () => {
  let fixture: ComponentFixture<Usuarios>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Usuarios], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Usuarios);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
