import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Inventario, Usuario, mensajeDeError } from '../../core/inventario';
import { Modal } from '../../shared/modal/modal';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, ReactiveFormsModule, Modal],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class Usuarios implements OnInit {
  usuarios = signal<Usuario[]>([]);
  cargando = signal(true);
  modalAbierto = signal(false);
  errorForm = signal('');
  guardando = signal(false);

  // Mismas reglas que valida el backend: usuario obligatorio y contraseña de 8 caracteres como minimo.
  form;

  constructor(private inventario: Inventario, private fb: FormBuilder) {
    this.form = this.fb.group({
      username: ['', [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-Z0-9._-]+$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      rol: ['OPERADOR', Validators.required],
      nombre: ['', Validators.maxLength(80)],
      apellidos: ['', Validators.maxLength(80)],
    });
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.inventario.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirNuevo(): void {
    this.form.reset({ username: '', password: '', rol: 'OPERADOR', nombre: '', apellidos: '' });
    this.errorForm.set('');
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorForm.set('Revise los campos marcados en rojo.');
      return;
    }
    const v = this.form.getRawValue();
    this.guardando.set(true);
    this.inventario
      .crearUsuario({
        username: (v.username ?? '').trim(),
        password: v.password ?? '',
        rol: v.rol ?? 'OPERADOR',
        nombre: (v.nombre ?? '').trim(),
        apellidos: (v.apellidos ?? '').trim(),
      })
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.modalAbierto.set(false);
          this.cargar();
        },
        error: (err) => {
          this.guardando.set(false);
          // 409 si el usuario ya existe; 400 si los datos no cumplen las reglas.
          this.errorForm.set(mensajeDeError(err, 'No se pudo crear el usuario.'));
        },
      });
  }

  cambiarEstado(u: Usuario): void {
    const accion = u.activo ? 'desactivar' : 'activar';
    if (!confirm(`¿Seguro que quieres ${accion} a ${u.username}?`)) return;

    this.inventario.cambiarEstadoUsuario(u.id, !u.activo).subscribe({
      next: () => this.cargar(),
      error: (err) => alert(mensajeDeError(err, 'No se pudo cambiar el estado.')),
    });
  }
}
