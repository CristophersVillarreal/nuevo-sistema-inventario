import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Auth } from './auth';

// Protege las pantallas exclusivas de un rol (por ejemplo, Usuarios solo para ADMIN).
// El rol permitido se declara en la ruta: data: { rol: 'ADMIN' }.
// Si el usuario no tiene ese rol, vuelve al Panel. La proteccion real sigue en el backend (403).
export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const rolRequerido = route.data?.['rol'] as string | undefined;

  if (!rolRequerido || auth.rol() === rolRequerido) {
    return true;
  }
  return router.createUrlTree(['/dashboard/panel']);
};
