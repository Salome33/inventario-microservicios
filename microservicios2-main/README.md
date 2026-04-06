# Quantum Stock

Sistema de inventario con microservicios en Spring Boot, PostgreSQL independiente por servicio, frontend Angular con guardias por rol y despliegue con Docker.

## Modulos del backend

- `discovery-server` en `8761`
- `api-gateway` en `8080`
- `auth-service` en `8081`
- `catalog-service` en `8082`
- `inventory-service` en `8083`
- `report-service` en `8084`

## Frontend

El frontend Angular vive en [`C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular`](C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular) y consume el gateway por `/api`.

Funcionalidad incluida:

- login y registro
- dashboard operativo
- CRUD de categorias
- CRUD de productos con stock
- entradas y salidas con fecha y hora
- gestion de usuarios
- reportes de stock, movimientos y auditoria
- vistas distintas para `ADMIN` y `USER`
- guardias de autenticacion y rol
- UI responsive con paleta azul petroleo, arena clara y acentos naranja

## Bases de datos

Cada microservicio usa su propia base PostgreSQL:

- `auth_db`
- `catalog_db`
- `inventory_db`
- `report_db`

## Abrir en IntelliJ

1. Abre IntelliJ IDEA.
2. Selecciona `Open`.
3. Elige [`C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main`](C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main).
4. Espera a que IntelliJ importe el `pom.xml` raiz.
5. Verifica que el SDK del proyecto sea Java 21.
6. Si quieres trabajar el frontend en paralelo, abre otra ventana de IntelliJ o WebStorm con [`C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular`](C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular).

## Ejecutar con Docker

Desde [`C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main`](C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main):

```bash
docker compose up --build
```

Accesos:

- frontend: `http://localhost:4200`
- API gateway: `http://localhost:8080`
- Eureka: `http://localhost:8761`

Para apagar todo:

```bash
docker compose down
```

Para borrar tambien el volumen de PostgreSQL:

```bash
docker compose down -v
```

## Ejecutar localmente sin Docker

### Backend

Requisitos:

- Java 21
- PostgreSQL en `localhost:5432`
- bases creadas: `auth_db`, `catalog_db`, `inventory_db`, `report_db`

Compilacion:

```powershell
.\mvnw.cmd clean package -DskipTests
```

Ejecucion sugerida desde IntelliJ:

1. corre `DiscoveryServerApplication`
2. corre `AuthServiceApplication`
3. corre `CatalogServiceApplication`
4. corre `InventoryServiceApplication`
5. corre `ReportServiceApplication`
6. corre `ApiGatewayApplication`

### Frontend

Desde [`C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular`](C:\Users\JOHN JAIRO\Documents\Playground\task-manager-angular):

```powershell
npm.cmd install
npm.cmd start
```

El proxy de Angular redirige `/api` a `http://localhost:8080`.

## Endpoints principales

Base URL del gateway: `http://localhost:8080`

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

### Usuarios

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/{id}/role`
- `PUT /api/users/{id}/status`

### Categorias

- `GET /api/categories`
- `GET /api/categories/{id}`
- `POST /api/categories`
- `PUT /api/categories/{id}`
- `DELETE /api/categories/{id}`

### Productos

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}`

### Inventario

- `GET /api/inventory/movements`
- `GET /api/inventory/movements/{id}`
- `POST /api/inventory/entries`
- `POST /api/inventory/exits`

### Reportes

- `GET /api/reports/stock`
- `GET /api/reports/movements`
- `GET /api/reports/audits`

## Ejemplos JSON

Registrar usuario:

```json
{
  "name": "Ana Admin",
  "email": "ana@inventario.com",
  "password": "Secreto123"
}
```

Crear categoria:

```json
{
  "name": "Bebidas",
  "description": "Productos liquidos"
}
```

Crear producto:

```json
{
  "name": "Agua 600ml",
  "sku": "AGUA-600",
  "description": "Botella de agua",
  "categoryId": "11111111-1111-1111-1111-111111111111",
  "price": 2500,
  "stock": 20,
  "active": true
}
```

Registrar movimiento:

```json
{
  "productId": "22222222-2222-2222-2222-222222222222",
  "quantity": 5,
  "occurredAt": "2026-03-19T10:30:00Z",
  "reference": "FACT-001",
  "notes": "Ingreso de proveedor"
}
```

## Google Cloud

La guia de despliegue paso a paso esta en [`C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main\docs\google-cloud-deploy.md`](C:\Users\JOHN JAIRO\Documents\Playground\microservicios2-main\docs\google-cloud-deploy.md).
