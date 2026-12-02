import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../core/auth';
import { Inventario } from '../../core/inventario';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  usuario = '';
  password = '';
  cargando = false;
  error = '';

  // Estado del backend segun GET /api/publico/saludo (recurso publico, sin token).
  estadoApi = signal<'verificando' | 'conectado' | 'sin-conexion'>('verificando');

  constructor(private auth: Auth, private router: Router, private inventario: Inventario) {}

  ngOnInit(): void {
    this.inventario.saludo().subscribe({
      next: () => this.estadoApi.set('conectado'),
      error: () => this.estadoApi.set('sin-conexion'),
    });
  }

  async ingresar(): Promise<void> {
    this.error = '';
    if (!this.usuario.trim() || !this.password) {
      this.error = 'Ingrese su usuario y su contraseña.';
      return;
    }
    this.cargando = true;
    const ok = await this.auth.iniciarSesion(this.usuario.trim(), this.password);
    this.cargando = false;

    if (ok) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error =
        this.estadoApi() === 'sin-conexion'
          ? 'No se pudo conectar con el servidor.'
          : 'Usuario o contraseña incorrectos.';
    }
  }
}
