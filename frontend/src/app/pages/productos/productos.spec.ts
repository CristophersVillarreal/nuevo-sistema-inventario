import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Productos } from './productos';
import { proveedoresDePrueba } from '../../testing';

describe('Productos (formulario reactivo)', () => {
  let fixture: ComponentFixture<Productos>;
  let componente: Productos;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api';

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Productos], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Productos);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API}/productos`).flush([
      { id: 1, nombre: 'Arroz Costeño 1kg', categoria: { id: 1, nombre: 'Abarrotes' }, ubicacion: null, fechaVencimiento: null, precio: 4.5, stock: 30, stockMinimo: 10 },
      { id: 2, nombre: 'Coca Cola 500ml', categoria: { id: 2, nombre: 'Bebidas' }, ubicacion: null, fechaVencimiento: null, precio: 2.5, stock: 5, stockMinimo: 15 },
    ]);
    http.expectOne(`${API}/categorias`).flush([{ id: 1, nombre: 'Abarrotes' }]);
  });

  afterEach(() => http.verify());

  it('muestra los productos recibidos y marca el stock bajo', () => {
    fixture.detectChanges();
    const filas = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(filas.length).toBe(2);
    expect(filas[1].classList).toContain('fila-alerta');
  });

  it('el buscador filtra por nombre o categoría', () => {
    componente.filtro.set('bebidas');
    expect(componente.productosFiltrados().map((p) => p.id)).toEqual([2]);
  });

  it('con datos inválidos no envía la petición y muestra el aviso', () => {
    componente.abrirNuevo();
    componente.form.patchValue({ nombre: '', precio: -1 });
    componente.guardar();
    http.expectNone(`${API}/productos`);
    expect(componente.errorForm()).toContain('Revise');
  });

  it('con datos válidos envía POST /api/productos con la categoría por id', () => {
    componente.abrirNuevo();
    componente.form.patchValue({ nombre: 'Galletas Soda', categoriaId: 1, precio: 1.2, stock: 10, stockMinimo: 5 });
    componente.guardar();
    const req = http.expectOne((r) => r.method === 'POST' && r.url === `${API}/productos`);
    expect(req.request.body.categoria).toEqual({ id: 1, nombre: '' });
    req.flush({ id: 3 }, { status: 201, statusText: 'Created' });
    // Tras guardar, la lista se vuelve a pedir para reflejar lo que hay en MySQL.
    http.expectOne(`${API}/productos`).flush([]);
    http.expectOne(`${API}/categorias`).flush([]);
    expect(componente.modalAbierto()).toBe(false);
  });

  it('si la API responde 400, el mensaje se muestra en el modal', () => {
    componente.abrirNuevo();
    componente.form.patchValue({ nombre: 'X', categoriaId: 1 });
    componente.guardar();
    http.expectOne((r) => r.method === 'POST').flush({ mensaje: 'Datos inválidos', detalles: { nombre: 'muy corto' } }, { status: 400, statusText: 'Bad Request' });
    expect(componente.errorForm()).toBe('Datos inválidos: muy corto');
    expect(componente.modalAbierto()).toBe(true);
  });
});
