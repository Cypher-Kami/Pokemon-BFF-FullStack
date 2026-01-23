#!/bin/bash

# Esperar a que la base de datos esté lista
echo "Esperando a que PostgreSQL esté listo..."
until php artisan migrate --force 2>/dev/null; do
  echo "PostgreSQL no está listo - esperando..."
  sleep 2
done

echo "Migraciones ejecutadas exitosamente"

# Iniciar el servidor
php artisan serve --host=0.0.0.0 --port=8000
