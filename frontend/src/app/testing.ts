import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './core/auth-interceptor';

// Proveedores comunes de las pruebas: HttpClient con un backend simulado (HttpTestingController),
// el interceptor real y un router vacio. Ninguna prueba necesita el backend en ejecucion.
export const proveedoresDePrueba = [
  provideHttpClient(withInterceptors([authInterceptor])),
  provideHttpClientTesting(),
  provideRouter([]),
];

// Token JWT de prueba (sin firma valida): solo se usa su campo exp en el navegador.
export function tokenDePrueba(segundosDeVida = 3600, rol = 'ADMIN'): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + segundosDeVida;
  return `${b64({ alg: 'HS256' })}.${b64({ sub: 'admin', rol, exp })}.firma`;
}
