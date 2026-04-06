# Despliegue en Google Cloud

## Opcion recomendada

Para este proyecto la ruta mas simple es una sola VM de Compute Engine con Docker, porque asi levantas:

- PostgreSQL
- Eureka
- gateway
- microservicios
- frontend Angular con Nginx

Todo el stack queda dentro del mismo `docker compose`.

## Crear la VM

1. En Google Cloud crea un proyecto nuevo.
2. Habilita `Compute Engine`.
3. Crea una VM `e2-micro`.
4. Usa Debian 12 o Ubuntu 22.04.
5. Marca `Allow HTTP traffic` y `Allow HTTPS traffic`.

## Instalar Docker

Conectate por SSH y ejecuta:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
exit
```

Vuelve a abrir la sesion SSH.

## Subir el proyecto

Opciones:

1. subirlo a GitHub y clonarlo
2. subir el zip del proyecto y descomprimirlo en la VM

La estructura esperada es:

- `microservicios2-main`
- `task-manager-angular`

## Levantar el stack

En la VM entra a la carpeta backend:

```bash
cd ~/microservicios2-main
docker compose up -d --build
```

## Puertos a exponer

Abre estas reglas en el firewall de Google Cloud si quieres acceder desde internet:

- `tcp:4200` frontend
- `tcp:8080` gateway
- `tcp:8761` eureka opcional para monitoreo

## URLs esperadas

Si la IP publica fuera `34.10.20.30`:

- frontend: `http://34.10.20.30:4200`
- gateway: `http://34.10.20.30:8080`
- eureka: `http://34.10.20.30:8761`

## Flujo de uso inicial

1. abre el frontend
2. registra el primer usuario
3. ese primer usuario quedara como `ADMIN`
4. crea categorias
5. crea productos con stock
6. registra entradas y salidas
7. consulta reportes y usuarios

## Comandos utiles

Ver contenedores:

```bash
docker ps
```

Ver logs:

```bash
docker compose logs -f
```

Ver logs de un servicio:

```bash
docker compose logs -f api-gateway
docker compose logs -f inventory-frontend
```

Actualizar despues de cambios:

```bash
docker compose down
docker compose up -d --build
```

Apagar todo:

```bash
docker compose down
```

## Nota de produccion

Para una entrega academica o prototipo esta arquitectura en una sola VM funciona bien. Si luego quieres endurecerla, el siguiente paso natural es:

1. mover PostgreSQL a Cloud SQL
2. publicar imagenes en Artifact Registry
3. llevar frontend y microservicios a Cloud Run o GKE
