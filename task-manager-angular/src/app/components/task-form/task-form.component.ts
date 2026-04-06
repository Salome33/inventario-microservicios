import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskPriority } from '../../models/task.model';
import { TaskPayload } from '../../services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css'
})
export class TaskFormComponent implements OnChanges {
  @Input() editingTask: Task | null = null;
  @Output() submitTask = new EventEmitter<TaskPayload>();
  @Output() cancelEdit = new EventEmitter<void>();

  readonly priorities: { value: TaskPriority; label: string }[] = [
    { value: 'low', label: 'Baja' },
    { value: 'medium', label: 'Media' },
    { value: 'high', label: 'Alta' }
  ];

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(240)]],
    priority: ['medium' as TaskPriority, Validators.required]
  });

  constructor(private readonly formBuilder: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editingTask']) {
      this.form.reset({
        title: this.editingTask?.title ?? '',
        description: this.editingTask?.description ?? '',
        priority: this.editingTask?.priority ?? 'medium'
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitTask.emit(this.form.getRawValue());

    if (!this.editingTask) {
      this.form.reset({
        title: '',
        description: '',
        priority: 'medium'
      });
    }
  }
}
