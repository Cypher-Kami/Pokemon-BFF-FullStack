# Pokémon BFF Full-Stack

Aplicación full-stack que implementa un Backend for Frontend (BFF) para gestionar información de Pokémon desde la PokeAPI, con sistema de autenticación y favoritos.

## Instalación y Setup

### Requisitos Previos

- Docker Desktop
- Docker Compose

### 1. Clonar el Repositorio

```bash
git clone https://github.com/Cypher-Kami/Pokemon-BFF-FullStack.git
cd pokemon-bff-fullstack
```

### 2. Levantar el Proyecto

```bash
docker compose up -d
```

Este comando iniciará automáticamente:
- PostgreSQL (puerto 5432)
- Backend Laravel (puerto 8000)
- Frontend Next.js (puerto 3000)

Las migraciones de base de datos se ejecutan automáticamente al iniciar el backend.

### 3. Acceder a la Aplicación

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api

## Variables de Entorno

### Backend (backend/.env)

El proyecto ya incluye un archivo `.env` preconfigurado. Las variables principales son:

```env
# Base de datos
DB_CONNECTION=pgsql
DB_HOST=db
DB_PORT=5432
DB_DATABASE=pokemon
DB_USERNAME=pokemon
DB_PASSWORD=pokemon

# JWT
JWT_SECRET=mnvKhgKn65QWqSIHZ3VJBwo5cXOBuds3jPvcT1CnHDG8Nh7phGn6Ae0DMkFj6am5

# Caché
CACHE_STORE=file
```

### Frontend (frontend/.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Cómo Ejecutar el Proyecto con Docker

### Iniciar los servicios

```bash
docker compose up -d
```

### Ver logs en tiempo real

```bash
docker compose logs -f
```

### Detener los servicios

```bash
docker compose down
```

### Reconstruir los contenedores (después de cambios)

```bash
docker compose build
docker compose up -d
```

### Verificar que los servicios están corriendo

```bash
docker ps
```

Deberías ver 3 contenedores activos:
- `pokemon_db` (PostgreSQL)
- `pokemon_backend` (Laravel)
- `pokemon_frontend` (Next.js)

## Cómo Ejecutar Tests

### Backend (PHPUnit)

```bash
# Ejecutar todos los tests
docker exec pokemon_backend php artisan test

# Ejecutar tests específicos
docker exec pokemon_backend php artisan test --filter=PokeApiServiceTest
docker exec pokemon_backend php artisan test --filter=FavoriteControllerTest
```

**Resultado esperado:** 11 tests pasando

### Frontend (Jest)

```bash
# Desde la carpeta frontend
cd frontend

# Ejecutar tests
pnpm test

# Modo watch (para desarrollo)
pnpm test:watch
```

**Resultado esperado:** 10 tests pasando
