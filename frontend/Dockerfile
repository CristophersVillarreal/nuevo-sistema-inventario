# Frontend Angular – imagen para despliegue (Proyecto Final)
# Etapa 1: genera los archivos estaticos con "ng build" (configuracion de produccion)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build

# Etapa 2: Nginx sirve la aplicacion y reenvia /api al backend
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
