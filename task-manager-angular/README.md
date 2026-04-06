# Gestor de tareas basico en Angular

Proyecto frontend en Angular standalone con una estructura simple para explicar:

- `models`
- `services`
- `components`

## Funcionalidades

- Crear tareas
- Editar tareas
- Eliminar tareas
- Marcar tareas como completadas o pendientes
- Buscar por titulo o descripcion
- Filtrar por estado y prioridad
- Ver estadisticas
- Guardar datos con `localStorage`

## Estructura principal

```text
task-manager-angular/
  src/
    app/
      components/
      models/
      services/
      app.component.*
```

## Archivos importantes

- `src/app/models/task.model.ts`: define la entidad tarea.
- `src/app/services/task.service.ts`: administra CRUD, filtros y almacenamiento.
- `src/app/components/`: contiene formulario, filtros, lista y estadisticas.
- `src/app/app.component.ts`: integra toda la aplicacion.

## Como correrlo

1. Instala dependencias con `npm install`
2. Ejecuta `npm start`
3. Abre `http://localhost:4200`

## Nota

Si `npm` falla en PowerShell por politicas de scripts, usa `npm.cmd install` y `npm.cmd start`.
