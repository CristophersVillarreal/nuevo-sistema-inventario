// Configuracion de PRODUCCION (ng build).
// apiUrl vacio: el frontend y la API se publican bajo el mismo dominio y el servidor web
// (Nginx) reenvia /api y /fotos-perfil al backend Spring Boot. Si la API se publica en otro
// dominio, se escribe aqui su direccion, por ejemplo 'https://api.laesquina.pe'.
export const environment = {
  production: true,
  apiUrl: '',
};
