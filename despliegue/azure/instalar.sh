#!/usr/bin/env bash
# Prepara la maquina virtual Ubuntu de Azure y levanta el sistema completo con HTTPS:
# Caddy (HTTPS) -> Nginx + Angular -> Spring Boot -> MySQL 8.4
#
# Uso, desde la raiz del repositorio clonado en la VM:
#   bash despliegue/azure/instalar.sh <dominio>
#   ej.: bash despliegue/azure/instalar.sh laesquina.eastus2.cloudapp.azure.com
# Se puede volver a ejecutar: no repite lo que ya esta hecho y conserva el .env y los datos.
set -euo pipefail

DOMINIO="${1:-}"
if [ -z "$DOMINIO" ]; then
  echo "Uso: bash despliegue/azure/instalar.sh <dominio>"
  exit 1
fi
cd "$(dirname "$0")/../.."

echo "== 1/4 Memoria de intercambio (swap) de 4 GB =="
# La VM tiene 1 GB de RAM; compilar Angular y Maven necesita mas memoria.
if ! sudo swapon --show | grep -q /swapfile; then
  sudo fallocate -l 4G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "== 2/4 Docker y Docker Compose =="
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

echo "== 3/4 Archivo .env (claves aleatorias generadas en el servidor) =="
# El .env nunca se sube a GitHub (esta en .gitignore). Solo se crea la primera vez.
if [ ! -f .env ]; then
  ( umask 077
    cat > .env <<ENV
DB_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 48)
GROQ_API_KEY=
DOMINIO=$DOMINIO
CORS_ORIGENES=https://${DOMINIO#http://}
ENV
  )
  echo ".env creado. Para activar el asistente IA, completar GROQ_API_KEY con: nano .env"
else
  sed -i "s|^DOMINIO=.*|DOMINIO=$DOMINIO|" .env
  echo ".env existente conservado (DOMINIO actualizado)."
fi

echo "== 4/4 Construccion de imagenes y arranque =="
COMPOSE="sudo docker compose -f docker-compose.yml -f despliegue/azure/docker-compose.azure.yml"
# Se construye una imagen a la vez para no agotar la memoria
$COMPOSE build backend
$COMPOSE build frontend
$COMPOSE up -d
$COMPOSE ps

echo
case "$DOMINIO" in http://*) URL="$DOMINIO" ;; *) URL="https://$DOMINIO" ;; esac
echo "Listo. En 1-2 minutos el sistema estara en: $URL"
echo "Ver registros: $COMPOSE logs -f backend"
