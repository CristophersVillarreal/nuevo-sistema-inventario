import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { proveedoresDePrueba } from './testing';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: proveedoresDePrueba }).compileComponents();
  });

  it('crea el componente raíz con su <router-outlet>', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
  });
});
