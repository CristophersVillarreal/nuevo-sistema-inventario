import { Component, input, output } from '@angular/core';

// Ventana emergente reutilizable: la usan Productos, Usuarios y Movimientos.
// El contenido (formulario) se proyecta con <ng-content>; el titulo llega como entrada
// y el cierre se avisa al componente padre con el evento (cerrar).
@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {
  titulo = input.required<string>();
  ancho = input<number>(440);
  cerrar = output<void>();
}
