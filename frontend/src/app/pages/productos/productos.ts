import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../core/auth';
import { Inventario, Producto, Categoria, mensajeDeError } from '../../core/inventario';
import { Modal } from '../../shared/modal/modal';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, ReactiveFormsModule, Modal],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  productos = signal<Producto[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  errorCarga = signal('');
  filtro = signal('');

  modalAbierto = signal(false);
  modalTitulo = signal('Nuevo producto');
  errorForm = signal('');
  guardando = signal(false);
  editandoId: number | null = null;

  // Formulario reactivo: las reglas coinciden con las validaciones del backend (@NotBlank, @PositiveOrZero...).
  form;

  // Lista filtrada por nombre, categoria o ubicacion (se recalcula sola al cambiar el filtro).
  productosFiltrados = computed(() => {
    const texto = this.filtro().trim().toLowerCase();
    if (!texto) return this.productos();
    return this.productos().filter((p) =>
      [p.nombre, p.categoria?.nombre ?? '', p.ubicacion ?? ''].some((v) => v.toLowerCase().includes(texto))
    );
  });

  constructor(
    private inventario: Inventario,
    public auth: Auth,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      categoriaId: [null as number | null, Validators.required],
      ubicacion: ['', Validators.maxLength(60)],
      fechaVencimiento: [''],
      precio: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.cargarTodo();
  }

  cargarTodo(): void {
    this.cargando.set(true);
    this.inventario.listarProductos().subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.errorCarga.set('');
        this.cargando.set(false);
      },
      error: (err) => {
        this.errorCarga.set(mensajeDeError(err, 'No se pudo cargar la lista de productos.'));
        this.cargando.set(false);
      },
    });
    this.inventario.listarCategorias().subscribe((categorias) => this.categorias.set(categorias));
  }

  abrirNuevo(): void {
    this.editandoId = null;
    this.form.reset({ nombre: '', categoriaId: null, ubicacion: '', fechaVencimiento: '', precio: 0, stock: 0, stockMinimo: 0 });
    this.errorForm.set('');
    this.modalTitulo.set('Nuevo producto');
    this.modalAbierto.set(true);
  }

  editar(p: Producto): void {
    this.editandoId = p.id;
    this.form.reset({
      nombre: p.nombre,
      categoriaId: p.categoria?.id ?? null,
      ubicacion: p.ubicacion ?? '',
      fechaVencimiento: p.fechaVencimiento ?? '',
      precio: p.precio,
      stock: p.stock,
      stockMinimo: p.stockMinimo,
    });
    this.errorForm.set('');
    this.modalTitulo.set('Editar producto');
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  // true si el campo es invalido y el usuario ya lo toco (o intento guardar).
  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorForm.set('Revise los campos marcados en rojo.');
      return;
    }
    const v = this.form.getRawValue();
    const producto: Partial<Producto> = {
      nombre: (v.nombre ?? '').trim(),
      // El backend busca la categoria real por su id.
      categoria: { id: v.categoriaId as number, nombre: '' },
      ubicacion: v.ubicacion?.trim() || null,
      fechaVencimiento: v.fechaVencimiento || null,
      precio: Number(v.precio),
      stock: Number(v.stock),
      stockMinimo: Number(v.stockMinimo),
    };

    const peticion = this.editandoId
      ? this.inventario.actualizar(this.editandoId, producto)
      : this.inventario.crear(producto);

    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalAbierto.set(false);
        this.cargarTodo();
      },
      error: (err) => {
        this.guardando.set(false);
        this.errorForm.set(mensajeDeError(err, 'No se pudo guardar el producto.'));
      },
    });
  }

  eliminar(p: Producto): void {
    if (!confirm(`¿Eliminar el producto "${p.nombre}"?`)) return;
    this.inventario.eliminar(p.id).subscribe({
      next: () => this.cargarTodo(),
      error: (err) => alert('No se pudo eliminar: ' + mensajeDeError(err, 'error desconocido')),
    });
  }

  verHistorial(p: Producto): void {
    this.router.navigate(['/dashboard/movimientos'], { queryParams: { producto: p.id } });
  }

  stockBajo(p: Producto): boolean {
    return p.stock <= p.stockMinimo;
  }
}
