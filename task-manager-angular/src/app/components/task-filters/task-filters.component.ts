import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskFilters } from '../../services/task.service';

@Component({
  selector: 'app-task-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-filters.component.html',
  styleUrl: './task-filters.component.css'
})
export class TaskFiltersComponent {
  @Input({ required: true }) filters!: TaskFilters;
  @Output() filtersChange = new EventEmitter<TaskFilters>();
  @Output() clearCompleted = new EventEmitter<void>();

  update<K extends keyof TaskFilters>(key: K, value: TaskFilters[K]): void {
    this.filtersChange.emit({
      ...this.filters,
      [key]: value
    });
  }
}
