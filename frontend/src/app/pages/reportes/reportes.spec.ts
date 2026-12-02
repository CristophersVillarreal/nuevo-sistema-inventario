import { Reportes } from './reportes';
import { Movimiento, Producto } from '../../core/inventario';

describe('Reportes (cálculos)', () => {
  const cat = (id: number, nombre: string) => ({ id, nombre });
  const productos: Producto[] = [
    { id: 1, nombre: 'Arroz', categoria: cat(1, 'Abarrotes'), ubicacion: null, fechaVencimiento: null, precio: 4.5, stock: 30, stockMinimo: 10 },
    { id: 2, nombre: 'Aceite', categoria: cat(1, 'Abarrotes'), ubicacion: null, fechaVencimiento: null, precio: 9.9, stock: 8, stockMinimo: 10 },
    { id: 3, nombre: 'Agua', categoria: cat(2, 'Bebidas'), ubicacion: null, fechaVencimiento: null, precio: 1.5, stock: 60, stockMinimo: 20 },
  ];

  it('valoriza el inventario por categoría y cuenta el stock bajo', () => {
    const filas = Reportes.resumirPorCategoria(productos);
    const abarrotes = filas.find((f) => f.categoria === 'Abarrotes')!;
    expect(abarrotes.productos).toBe(2);
    expect(abarrotes.unidades).toBe(38);
    expect(abarrotes.valor).toBeCloseTo(30 * 4.5 + 8 * 9.9, 5);
    expect(abarrotes.stockBajo).toBe(1);
    expect(filas[0].categoria).toBe('Abarrotes'); // ordenado por valor descendente
  });

  it('filtra los movimientos por rango de fechas y calcula el neto', () => {
    const m = (id: number, tipo: 'ENTRADA' | 'SALIDA', cantidad: number, fecha: string): Movimiento =>
      ({ id, tipo, cantidad, fecha, registradoPor: 'admin', producto: productos[0] });
    const movs = [m(1, 'ENTRADA', 10, '2026-11-01T09:00:00'), m(2, 'SALIDA', 3, '2026-11-15T09:00:00'), m(3, 'SALIDA', 99, '2026-12-01T09:00:00')];
    const enRango = Reportes.filtrarPorFecha(movs, '2026-11-01', '2026-11-30');
    expect(enRango.length).toBe(2);
    expect(Reportes.resumirMovimientos(enRango)).toEqual([{ producto: 'Arroz', entradas: 10, salidas: 3, neto: 7 }]);
  });
});
