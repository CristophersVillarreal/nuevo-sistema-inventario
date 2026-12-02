import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './layout/dashboard/dashboard';
import { Panel } from './pages/panel/panel';
import { Productos } from './pages/productos/productos';
import { Movimientos } from './pages/movimientos/movimientos';
import { Alertas } from './pages/alertas/alertas';
import { Reportes } from './pages/reportes/reportes';
import { Asistente } from './pages/asistente/asistente';
import { Usuarios } from './pages/usuarios/usuarios';
import { Perfil } from './pages/perfil/perfil';
import { authGuard } from './core/auth-guard';
import { rolGuard } from './core/rol-guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      { path: 'panel', component: Panel },
      { path: 'productos', component: Productos },
      { path: 'movimientos', component: Movimientos },
      { path: 'alertas', component: Alertas },
      { path: 'reportes', component: Reportes },
      { path: 'asistente', component: Asistente },
      { path: 'usuarios', component: Usuarios, canActivate: [rolGuard], data: { rol: 'ADMIN' } },
      { path: 'perfil', component: Perfil },
      { path: '', redirectTo: 'panel', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
