import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AbstractControl, FormArray, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Inventario, Movimiento, NuevoMovimiento, Producto, TipoMovimiento, mensajeDeError } from '../../core/inventario';
import { Modal } from '../../shared/modal/modal';

// RF02 (registrar entradas y salidas) y RF05 (historial de un producto).
// ADMIN y OPERADOR pueden usar esta pantalla; el backend aplica la transaccion y valida el stock.
@Component({
  selector: 'app-movimientos',
  imports: [CommonModule, ReactiveFormsModule, Modal, DatePipe],
  templateUrl: './movimientos.html',
  styleUrl: './movimientos.css',
})
export class Movimientos implements OnInit {
  productos = signal<Producto[]>([]);
  movimientos = signal<Movimiento[]>([]);
  productoFiltro = signal<number | null>(null);
  cargando = signal(true);
  errorCarga = signal('');
  mensajeOk = signal('');

  modal = signal<'individual' | 'lote' | null>(null);
  errorForm = signal('');
  guardando = signal(false);

  totalEntradas = computed(() =>
    this.movimientos().filter((m) => m.tipo === 'ENTRADA').reduce((s, m) => s + m.cantidad, 0)
  );
  totalSalidas = computed(() =>
    this.movimientos().filter((m) => m.tipo === 'SALIDA').reduce((s, m) => s + m.cantidad, 0)
  );
  productoSeleccionado = computed(() => this.productos().find((p) => p.id === this.productoFiltro()) ?? null);

  form;
  formLote;

  constructor(
    private inventario: Inventario,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      tipo: ['ENTRADA' as TipoMovimiento, Validators.required],
      productoId: [null as number | null, Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
    });
    this.formLote = this.fb.group({ items: this.fb.array([this.nuevoItem()]) });
  }

  ngOnInit(): void {
    this.inventario.listarProductos().subscribe((lista) => this.productos.set(lista));
    // Si se llega desde Productos ("Historial"), la URL trae ?producto=<id>.
    this.route.queryParamMap.subscribe((params) => {
      const id = params.get('producto');
      this.productoFiltro.set(id ? Number(id) : null);
      this.cargarMovimientos();
    });
  }

  cargarMovimientos(): void {
    this.cargando.set(true);
    const id = this.productoFiltro();
    const peticion = id ? this.inventario.historialProducto(id) : this.inventario.listarMovimientos();
    peticion.subscribe({
      next: (lista) => {
        this.movimientos.set(lista);
        this.errorCarga.set('');
        this.cargando.set(false);
      },
      error: (err) => {
        this.movimientos.set([]);
        this.errorCarga.set(mensajeDeError(err, 'No se pudo cargar el historial.'));
        this.cargando.set(false);
      },
    });
  }

  filtrarPorProducto(valor: string): void {
    // Se refleja en la URL para que el historial se pueda recargar o compartir.
    this.router.navigate([], { queryParams: { producto: valor ? valor : null } });
  }

  // ---------- Registro individual ----------
  abrirIndividual(tipo: TipoMovimiento): void {
    this.form.reset({ tipo, productoId: this.productoFiltro(), cantidad: 1 });
    this.errorForm.set('');
    this.mensajeOk.set('');
    this.modal.set('individual');
  }

  stockDe(id: number | null | undefined): number | null {
    return this.productos().find((p) => p.id === id)?.stock ?? null;
  }

  // Aviso previo (el backend vuelve a validar y responde 400 si no alcanza el stock).
  salidaExcedeStock(): boolean {
    const v = this.form.getRawValue();
    const stock = this.stockDe(v.productoId);
    return v.tipo === 'SALIDA' && stock !== null && Number(v.cantidad) > stock;
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  registrar(): void {
    if (this.form.invalid || this.salidaExcedeStock()) {
      this.form.markAllAsTouched();
      this.errorForm.set(this.salidaExcedeStock() ? 'La cantidad supera el stock disponible.' : 'Revise los campos marcados.');
      return;
    }
    const v = this.form.getRawValue();
    const movimiento: NuevoMovimiento = {
      tipo: v.tipo as TipoMovimiento,
      cantidad: Number(v.cantidad),
      producto: { id: v.productoId as number },
    };
    this.guardando.set(true);
    this.inventario.registrarMovimiento(movimiento).subscribe({
      next: (m) => {
        this.guardando.set(false);
        this.modal.set(null);
        this.mensajeOk.set(
          `${m.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} de ${m.cantidad} u. registrada para ${m.producto.nombre}. Stock actual: ${m.producto.stock}.`
        );
        this.recargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.errorForm.set(mensajeDeError(err, 'No se pudo registrar el movimiento.'));
      },
    });
  }

  // ---------- Registro por lote (todo o nada) ----------
  get items(): FormArray {
    return this.formLote.get('items') as FormArray;
  }

  private nuevoItem() {
    return this.fb.group(
      {
        tipo: ['ENTRADA' as TipoMovimiento, Validators.required],
        productoId: [null as number | null, Validators.required],
        cantidad: [1, [Validators.required, Validators.min(1)]],
      },
      { validators: (g: AbstractControl) => this.validarStockItem(g) }
    );
  }

  private validarStockItem(g: AbstractControl): ValidationErrors | null {
    const v = g.value;
    const stock = this.stockDe(v.productoId);
    return v.tipo === 'SALIDA' && stock !== null && Number(v.cantidad) > stock ? { stockInsuficiente: true } : null;
  }

  abrirLote(): void {
    this.items.clear();
    this.items.push(this.nuevoItem());
    this.errorForm.set('');
    this.mensajeOk.set('');
    this.modal.set('lote');
  }

  agregarItem(): void {
    this.items.push(this.nuevoItem());
  }

  quitarItem(i: number): void {
    if (this.items.length > 1) this.items.removeAt(i);
  }

  registrarLote(): void {
    if (this.formLote.invalid) {
      this.formLote.markAllAsTouched();
      this.errorForm.set('Revise los ítems: todos necesitan producto y una cantidad válida.');
      return;
    }
    const lote: NuevoMovimiento[] = this.items.getRawValue().map((v: any) => ({
      tipo: v.tipo,
      cantidad: Number(v.cantidad),
      producto: { id: v.productoId },
    }));
    this.guardando.set(true);
    this.inventario.registrarLote(lote).subscribe({
      next: (registrados) => {
        this.guardando.set(false);
        this.modal.set(null);
        this.mensajeOk.set(`Lote registrado: ${registrados.length} movimientos en una sola transacción.`);
        this.recargar();
      },
      error: (err) => {
        // Si un ítem falla, el backend revierte todo el lote (rollback) y explica cuál falló.
        this.guardando.set(false);
        this.errorForm.set(mensajeDeError(err, 'No se pudo registrar el lote.'));
      },
    });
  }

  cerrarModal(): void {
    this.modal.set(null);
  }

  private recargar(): void {
    this.inventario.listarProductos().subscribe((lista) => this.productos.set(lista));
    this.cargarMovimientos();
  }
}
