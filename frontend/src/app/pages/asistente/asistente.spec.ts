import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Asistente } from './asistente';
import { proveedoresDePrueba } from '../../testing';

describe('Asistente', () => {
  let fixture: ComponentFixture<Asistente>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Asistente], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Asistente);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
