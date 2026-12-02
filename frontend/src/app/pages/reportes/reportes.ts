import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Inventario, Movimiento, Producto } from '../../core/inventario';

export interface FilaCategoria {
  categoria: string;
  productos: number;
  unidades: number;
  valor: number;
  stockBajo: number;
}

export interface FilaMovimientos {
  producto: string;
  entradas: number;
  salidas: number;
  neto: number;
}

// Fecha local en formato AAAA-MM-DD (el que usan los campos de tipo date).
function fechaIso(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Reportes calculados en el navegador a partir de datos REALES de la API
// (GET /api/productos y GET /api/movimientos); no se usan datos simulados.
@Component({
  selector: 'app-reportes',
  imports: [CommonModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes implements OnInit {
  productos = signal<Producto[]>([]);
  movimientos = signal<Movimiento[]>([]);
  cargando = signal(true);
  error = signal('');

  desde = signal(fechaIso(new Date(Date.now() - 29 * 86400000)));
  hasta = signal(fechaIso(new Date()));

  porCategoria = computed<FilaCategoria[]>(() => Reportes.resumirPorCategoria(this.productos()));
  totalValor = computed(() => this.porCategoria().reduce((s, f) => s + f.valor, 0));
  totalUnidades = computed(() => this.porCategoria().reduce((s, f) => s + f.unidades, 0));

  movimientosEnRango = computed(() => Reportes.filtrarPorFecha(this.movimientos(), this.desde(), this.hasta()));
  porProducto = computed<FilaMovimientos[]>(() => Reportes.resumirMovimientos(this.movimientosEnRango()));

  constructor(private inventario: Inventario) {}

  ngOnInit(): void {
    this.inventario.listarProductos().subscribe({
      next: (lista) => {
        this.productos.set(lista);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los datos del reporte.');
        this.cargando.set(false);
      },
    });
    this.inventario.listarMovimientos().subscribe({ next: (lista) => this.movimientos.set(lista) });
  }

  // ---------- Calculos (estaticos para probarlos sin la interfaz) ----------
  static resumirPorCategoria(productos: Producto[]): FilaCategoria[] {
    const mapa = new Map<string, FilaCategoria>();
    for (const p of productos) {
      const nombre = p.categoria?.nombre ?? 'Sin categoría';
      const fila = mapa.get(nombre) ?? { categoria: nombre, productos: 0, unidades: 0, valor: 0, stockBajo: 0 };
      fila.productos++;
      fila.unidades += p.stock;
      fila.valor += p.stock * p.precio;
      if (p.stock <= p.stockMinimo) fila.stockBajo++;
      mapa.set(nombre, fila);
    }
    return [...mapa.values()].sort((a, b) => b.valor - a.valor);
  }

  static filtrarPorFecha(movs: Movimiento[], desde: string, hasta: string): Movimiento[] {
    return movs.filter((m) => {
      const dia = m.fecha.substring(0, 10);
      return (!desde || dia >= desde) && (!hasta || dia <= hasta);
    });
  }

  static resumirMovimientos(movs: Movimiento[]): FilaMovimientos[] {
    const mapa = new Map<string, FilaMovimientos>();
    for (const m of movs) {
      const fila = mapa.get(m.producto.nombre) ?? { producto: m.producto.nombre, entradas: 0, salidas: 0, neto: 0 };
      if (m.tipo === 'ENTRADA') fila.entradas += m.cantidad;
      else fila.salidas += m.cantidad;
      fila.neto = fila.entradas - fila.salidas;
      mapa.set(m.producto.nombre, fila);
    }
    return [...mapa.values()].sort((a, b) => a.producto.localeCompare(b.producto));
  }

  // ---------- Exportacion ----------
  exportarInventario(): void {
    const filas = this.porCategoria().map((f) => [f.categoria, f.productos, f.unidades, f.valor.toFixed(2), f.stockBajo]);
    this.descargarCsv('reporte_inventario.csv', ['Categoría', 'Productos', 'Unidades', 'Valor (S/)', 'Con stock bajo'], filas);
  }

  exportarMovimientos(): void {
    const filas = this.porProducto().map((f) => [f.producto, f.entradas, f.salidas, f.neto]);
    this.descargarCsv(`movimientos_${this.desde()}_${this.hasta()}.csv`, ['Producto', 'Entradas', 'Salidas', 'Neto'], filas);
  }

  imprimir(): void {
    window.print();
  }

  private descargarCsv(nombre: string, cabecera: string[], filas: (string | number)[][]): void {
    const escapar = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const texto = [cabecera, ...filas].map((f) => f.map(escapar).join(';')).join('\r\n');
    // BOM para que Excel reconozca las tildes (UTF-8).
    const blob = new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }
}
