import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { proveedoresDePrueba } from '../../testing';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Login], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  });

  it('se crea sin depender del backend', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
