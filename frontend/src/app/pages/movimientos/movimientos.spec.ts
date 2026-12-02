import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Movimientos } from './movimientos';
import { proveedoresDePrueba } from '../../testing';

describe('Movimientos', () => {
  let fixture: ComponentFixture<Movimientos>;
  let componente: Movimientos;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api';
  const aceite = { id: 2, nombre: 'Aceite Primor 1L', categoria: null, ubicacion: null, fechaVencimiento: null, precio: 9.9, stock: 8, stockMinimo: 10 };

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Movimientos], providers: proveedoresDePrueba }).compileComponents();
    fixture = TestBed.createComponent(Movimientos);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API}/productos`).flush([aceite]);
    http.expectOne(`${API}/movimientos`).flush([
      { id: 1, tipo: 'ENTRADA', cantidad: 10, fecha: '2026-11-20T10:00:00', registradoPor: 'admin', producto: aceite },
      { id: 2, tipo: 'SALIDA', cantidad: 4, fecha: '2026-11-21T10:00:00', registradoPor: 'operador', producto: aceite },
    ]);
  });

  afterEach(() => http.verify());

  it('totaliza las unidades ingresadas y retiradas', () => {
    expect(componente.totalEntradas()).toBe(10);
    expect(componente.totalSalidas()).toBe(4);
  });

  it('avisa antes de enviar una salida mayor al stock y no llama a la API', () => {
    componente.abrirIndividual('SALIDA');
    componente.form.patchValue({ productoId: 2, cantidad: 50 });
    expect(componente.salidaExcedeStock()).toBe(true);
    componente.registrar();
    http.expectNone(`${API}/movimientos`);
  });

  it('registra una entrada válida con POST /api/movimientos y recarga los datos', () => {
    componente.abrirIndividual('ENTRADA');
    componente.form.patchValue({ productoId: 2, cantidad: 5 });
    componente.registrar();
    const req = http.expectOne((r) => r.method === 'POST' && r.url === `${API}/movimientos`);
    expect(req.request.body).toEqual({ tipo: 'ENTRADA', cantidad: 5, producto: { id: 2 } });
    req.flush({ id: 3, tipo: 'ENTRADA', cantidad: 5, fecha: '', registradoPor: 'admin', producto: { ...aceite, stock: 13 } }, { status: 201, statusText: 'Created' });
    http.expectOne(`${API}/productos`).flush([{ ...aceite, stock: 13 }]);
    http.expectOne(`${API}/movimientos`).flush([]);
    expect(componente.mensajeOk()).toContain('Stock actual: 13');
  });

  it('si el lote falla, muestra el motivo del rollback que devuelve la API', () => {
    componente.abrirLote();
    componente.items.at(0).patchValue({ productoId: 2, cantidad: 1 });
    componente.registrarLote();
    http.expectOne(`${API}/movimientos/lote`).flush(
      { mensaje: 'Ítem 1 del lote: Producto no encontrado con id 2. Se revirtió todo el lote' },
      { status: 404, statusText: 'Not Found' }
    );
    expect(componente.errorForm()).toContain('Se revirtió todo el lote');
  });
});
