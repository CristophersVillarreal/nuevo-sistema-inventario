import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Inventario, mensajeDeError } from './inventario';
import { proveedoresDePrueba } from '../testing';

describe('Servicio Inventario (contratos REST)', () => {
  let servicio: Inventario;
  let http: HttpTestingController;
  const API = 'http://localhost:8080/api';

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: proveedoresDePrueba });
    servicio = TestBed.inject(Inventario);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listarProductos hace GET /api/productos y entrega la lista', () => {
    let recibidos = 0;
    servicio.listarProductos().subscribe((lista) => (recibidos = lista.length));
    const req = http.expectOne(`${API}/productos`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1 }, { id: 2 }]);
    expect(recibidos).toBe(2);
  });

  it('porVencer envía el parámetro dias', () => {
    servicio.porVencer(15).subscribe();
    const req = http.expectOne((r) => r.url === `${API}/productos/por-vencer`);
    expect(req.request.params.get('dias')).toBe('15');
    req.flush([]);
  });

  it('actualizar hace PUT /api/productos/{id} con el cuerpo JSON', () => {
    servicio.actualizar(4, { nombre: 'Leche' }).subscribe();
    const req = http.expectOne(`${API}/productos/4`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ nombre: 'Leche' });
    req.flush({});
  });

  it('registrarMovimiento hace POST /api/movimientos con el producto por id', () => {
    servicio.registrarMovimiento({ tipo: 'SALIDA', cantidad: 3, producto: { id: 4 } }).subscribe();
    const req = http.expectOne(`${API}/movimientos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ tipo: 'SALIDA', cantidad: 3, producto: { id: 4 } });
    req.flush({});
  });

  it('registrarLote hace POST /api/movimientos/lote con un arreglo', () => {
    servicio.registrarLote([{ tipo: 'ENTRADA', cantidad: 1, producto: { id: 1 } }]).subscribe();
    const req = http.expectOne(`${API}/movimientos/lote`);
    expect(Array.isArray(req.request.body)).toBe(true);
    req.flush([]);
  });

  it('historialProducto consulta /api/movimientos/producto/{id}', () => {
    servicio.historialProducto(7).subscribe();
    http.expectOne(`${API}/movimientos/producto/7`).flush([]);
  });

  it('saludo consume el recurso público /api/publico/saludo', () => {
    servicio.saludo().subscribe();
    http.expectOne(`${API}/publico/saludo`).flush({ mensaje: 'ok' });
  });

  it('mensajeDeError usa el campo "mensaje" de la API y el detalle por campo', () => {
    expect(mensajeDeError({ error: { mensaje: 'Stock insuficiente' } }, 'x')).toBe('Stock insuficiente');
    expect(mensajeDeError({ error: { mensaje: 'Datos inválidos', detalles: { nombre: 'El nombre es obligatorio' } } }, 'x'))
      .toBe('Datos inválidos: El nombre es obligatorio');
    expect(mensajeDeError({ status: 0 }, 'x')).toBe('No se pudo conectar con el servidor.');
    expect(mensajeDeError({}, 'por defecto')).toBe('por defecto');
  });
});
