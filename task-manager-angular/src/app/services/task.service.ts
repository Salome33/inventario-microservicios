import { Injectable } from '@angular/core';
import { Task, TaskPriority, TaskStats } from '../models/task.model';

export interface TaskPayload {
  title: string;
  description: string;
  priority: TaskPriority;
}

export interface TaskFilters {
  search: string;
  status: 'all' | 'pending' | 'completed';
  priority: 'all' | TaskPriority;
}

const STORAGE_KEY = 'task-manager-angular.tasks';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor() {
    this.seed();
  }

  getTasks(): Task[] {
    return this.read().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  createTask(payload: TaskPayload): Task {
    this.validate(payload);

    const task: Task = {
      id: crypto.randomUUID(),
      title: payload.title.trim(),
      description: payload.description.trim(),
      priority: payload.priority,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const tasks = this.getTasks();
    tasks.unshift(task);
    this.write(tasks);
    return task;
  }

  updateTask(taskId: string, payload: TaskPayload): Task {
    this.validate(payload);

    const tasks = this.getTasks();
    const task = tasks.find((item) => item.id === taskId);

    if (!task) {
      throw new Error('No se encontro la tarea a editar.');
    }

    task.title = payload.title.trim();
    task.description = payload.description.trim();
    task.priority = payload.priority;
    task.updatedAt = new Date().toISOString();

    this.write(tasks);
    return task;
  }

  toggleTask(taskId: string): void {
    const tasks = this.getTasks();
    const task = tasks.find((item) => item.id === taskId);

    if (!task) {
      return;
    }

    task.completed = !task.completed;
    task.updatedAt = new Date().toISOString();
    this.write(tasks);
  }

  deleteTask(taskId: string): void {
    const tasks = this.getTasks().filter((task) => task.id !== taskId);
    this.write(tasks);
  }

  clearCompleted(): void {
    const tasks = this.getTasks().filter((task) => !task.completed);
    this.write(tasks);
  }

  filterTasks(filters: TaskFilters): Task[] {
    const term = filters.search.trim().toLowerCase();

    return this.getTasks().filter((task) => {
      const matchesSearch = !term
        || task.title.toLowerCase().includes(term)
        || task.description.toLowerCase().includes(term);

      const matchesStatus = filters.status === 'all'
        || (filters.status === 'pending' && !task.completed)
        || (filters.status === 'completed' && task.completed);

      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }

  getStats(): TaskStats {
    const tasks = this.getTasks();
    const completed = tasks.filter((task) => task.completed).length;
    const highPriority = tasks.filter((task) => task.priority === 'high').length;

    return {
      total: tasks.length,
      completed,
      pending: tasks.length - completed,
      highPriority
    };
  }

  private validate(payload: TaskPayload): void {
    if (!payload.title.trim()) {
      throw new Error('El titulo es obligatorio.');
    }
  }

  private seed(): void {
    if (this.read().length > 0) {
      return;
    }

    const now = new Date().toISOString();

    const examples: Task[] = [
      {
        id: crypto.randomUUID(),
        title: 'Preparar exposicion',
        description: 'Organizar la demostracion del gestor en Angular.',
        priority: 'high',
        completed: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: crypto.randomUUID(),
        title: 'Revisar pendientes',
        description: 'Separar tareas por prioridad y estado.',
        priority: 'medium',
        completed: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: crypto.randomUUID(),
        title: 'Pulir interfaz',
        description: 'Ajustar colores, paneles y tarjetas.',
        priority: 'low',
        completed: true,
        createdAt: now,
        updatedAt: now
      }
    ];

    this.write(examples);
  }

  private read(): Task[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as Task[] : [];
  }

  private write(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }
}
