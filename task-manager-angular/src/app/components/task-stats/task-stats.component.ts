import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TaskStats } from '../../models/task.model';

@Component({
  selector: 'app-task-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-stats.component.html',
  styleUrl: './task-stats.component.css'
})
export class TaskStatsComponent {
  @Input({ required: true }) stats!: TaskStats;
}
