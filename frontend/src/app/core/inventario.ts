import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  nombre: string;
  categoria: Categoria | null;
  ubicacion: string | null;
  fechaVencimiento: string | null;
  precio: number;
  stock: number;
  stockMinimo: number;
}

export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

// Respuesta de GET /api/movimientos y GET /api/movimientos/producto/{id}
export interface Movimiento {
  id: number;
  tipo: TipoMovimiento;
  cantidad: number;
  fecha: string;
  registradoPor: string | null;
  producto: Producto;
}

// Cuerpo de POST /api/movimientos: el producto se envia solo con su id.
export interface NuevoMovimiento {
  tipo: TipoMovimiento;
  cantidad: number;
  producto: { id: number };
}

export interface Usuario {
  id: number;
  username: string;
  nombre: string;
  apellidos: string;
  rol: string;
  activo: boolean;
}

export interface NuevoUsuario {
  username: string;
  password: string;
  rol: string;
  nombre: string;
  apellidos: string;
}

export interface PerfilUsuario {
  username: string;
  nombre: string;
  apellidos: string;
  foto: string;
  rol: string;
}

export interface Saludo {
  mensaje: string;
  aplicacion: string;
  fecha: string;
}

// URL base de la API: se toma del archivo environment (desarrollo o produccion),
// de modo que al desplegar no se modifica ningun servicio.
export const API_URL = `${environment.apiUrl}/api`;
const API = `${API_URL}/productos`;
const API_CATEGORIAS = `${API_URL}/categorias`;
const API_MOVIMIENTOS = `${API_URL}/movimientos`;
const API_USUARIOS = `${API_URL}/usuarios`;
const API_PERFIL = `${API_URL}/perfil`;

// Direccion publica de una foto de perfil guardada en el backend.
export function urlFotoPerfil(archivo: string | null | undefined): string {
  return archivo ? `${environment.apiUrl}/fotos-perfil/${archivo}` : '';
}

@Injectable({ providedIn: 'root' })
export class Inventario {
  constructor(private http: HttpClient) {}

  // ---------- Recurso publico (sin token) ----------
  saludo(): Observable<Saludo> {
    return this.http.get<Saludo>(`${API_URL}/publico/saludo`);
  }

  // ---------- Productos y categorias ----------
  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(API);
  }

  listarCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(API_CATEGORIAS);
  }

  stockBajo(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${API}/stock-bajo`);
  }

  porVencer(dias = 30): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${API}/por-vencer`, { params: { dias } });
  }

  crear(producto: Partial<Producto>): Observable<Producto> {
    return this.http.post<Producto>(API, producto);
  }

  actualizar(id: number, producto: Partial<Producto>): Observable<Producto> {
    return this.http.put<Producto>(`${API}/${id}`, producto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }

  // ---------- Movimientos de inventario (RF02 y RF05) ----------
  listarMovimientos(): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(API_MOVIMIENTOS);
  }

  historialProducto(productoId: number): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(`${API_MOVIMIENTOS}/producto/${productoId}`);
  }

  registrarMovimiento(movimiento: NuevoMovimiento): Observable<Movimiento> {
    return this.http.post<Movimiento>(API_MOVIMIENTOS, movimiento);
  }

  registrarLote(lote: NuevoMovimiento[]): Observable<Movimiento[]> {
    return this.http.post<Movimiento[]>(`${API_MOVIMIENTOS}/lote`, lote);
  }

  // ---------- Usuarios (solo ADMIN) ----------
  listarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(API_USUARIOS);
  }

  crearUsuario(usuario: NuevoUsuario): Observable<Usuario> {
    return this.http.post<Usuario>(API_USUARIOS, usuario);
  }

  cambiarEstadoUsuario(id: number, activo: boolean): Observable<Usuario> {
    return this.http.put<Usuario>(`${API_USUARIOS}/${id}/estado`, { activo });
  }

  // ---------- Perfil del usuario autenticado ----------
  verMiPerfil(): Observable<PerfilUsuario> {
    return this.http.get<PerfilUsuario>(API_PERFIL);
  }

  actualizarMiPerfil(datos: { nombre: string; apellidos: string }): Observable<PerfilUsuario> {
    return this.http.put<PerfilUsuario>(API_PERFIL, datos);
  }

  subirFotoPerfil(archivo: File): Observable<PerfilUsuario> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post<PerfilUsuario>(`${API_PERFIL}/foto`, formData);
  }

  // ---------- Asistente con IA ----------
  consultarAsistente(pregunta: string): Observable<{ respuesta: string }> {
    return this.http.post<{ respuesta: string }>(`${API_URL}/asistente/consultar`, { pregunta });
  }
}

// Mensaje de error que devuelve la API (campo "mensaje" de ErrorRespuesta), con el detalle por campo si existe.
export function mensajeDeError(err: any, porDefecto: string): string {
  const cuerpo = err?.error;
  if (cuerpo?.detalles) {
    const detalle = Object.values(cuerpo.detalles as Record<string, string>).join(' ');
    return `${cuerpo.mensaje}: ${detalle}`;
  }
  if (cuerpo?.mensaje) return cuerpo.mensaje;
  if (err?.status === 0) return 'No se pudo conectar con el servidor.';
  return porDefecto;
}
