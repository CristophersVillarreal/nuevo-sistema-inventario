import { TestBed } from '@angular/core/testing';
import { Modal } from './modal';

describe('Modal reutilizable', () => {
  it('muestra el título y emite (cerrar) al pulsar fuera del cuadro', () => {
    TestBed.configureTestingModule({ imports: [Modal] });
    const fixture = TestBed.createComponent(Modal);
    fixture.componentRef.setInput('titulo', 'Nuevo producto');
    fixture.detectChanges();
    let cerrado = false;
    fixture.componentInstance.cerrar.subscribe(() => (cerrado = true));
    const raiz = fixture.nativeElement as HTMLElement;
    expect(raiz.querySelector('h3')?.textContent).toBe('Nuevo producto');
    (raiz.querySelector('.fondo-modal') as HTMLElement).click();
    expect(cerrado).toBe(true);
  });
});
