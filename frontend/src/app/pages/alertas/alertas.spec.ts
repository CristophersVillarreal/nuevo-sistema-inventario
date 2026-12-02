import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Alertas } from './alertas';
import { proveedoresDePrueba } from '../../testing';

describe('Alertas', () => {
  let fixture: ComponentFixture<Alertas>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Alertas], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Alertas);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
