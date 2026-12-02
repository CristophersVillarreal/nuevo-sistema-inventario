import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Panel } from './panel';
import { proveedoresDePrueba } from '../../testing';

describe('Panel', () => {
  let fixture: ComponentFixture<Panel>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Panel], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Panel);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
