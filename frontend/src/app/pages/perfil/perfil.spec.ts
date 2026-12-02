import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Perfil } from './perfil';
import { proveedoresDePrueba } from '../../testing';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Perfil], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
