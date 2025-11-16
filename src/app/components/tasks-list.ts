import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Task, TaskStatus } from '../models/task.model';
import { TaskService } from '../services/task-service';

@Component({
  selector: 'app-tasks-list',
  imports: [FormsModule, CommonModule],
  template: `
    <div class="bg-white rounded-xl shadow-lg border border-gray-200">
      <div class="p-6 border-b border-gray-200 bg-gray-50">
        <div class="flex items-center justify-between mb-4 flex-wrap gap-4">
          <h2 class="text-2xl font-bold text-gray-900">Task List</h2>
          <div class="flex items-center gap-2">
            <select
              [(ngModel)]="selectedFilter"
              (change)="onFilterChange(selectedFilter)"
              class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
            >
              @for (status of taskStatuses; track status) {
              <option [value]="status">
                {{ status === 'All' ? 'All Tasks' : status }}
              </option>
              }
            </select>
          </div>
        </div>
      </div>

      @if (filteredTasks.length === 0) {
      <div class="p-12 text-center">
        <p class="text-gray-500 text-lg font-medium">No tasks found</p>
      </div>
      } @if (filteredTasks.length > 0) {
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th
                class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
              >
                Title
              </th>
              <th
                class="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
              >
                Description
              </th>
              <th
                class="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (task of filteredTasks; track task.id) {
            <tr class="hover:bg-gray-50 transition">
              <!--  -->
              <td class="px-6 py-4">
                <div class="text-sm font-semibold text-gray-900">{{ task.title }}</div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-600 max-w-md">{{ task.description }}</div>
              </td>
              <td class="px-6 py-4 text-center">
                <span
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap"
                  [ngClass]="getStatusClass(task.status)"
                >
                  {{ task.status }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center justify-center gap-2">
                  @if (canMarkInProgress(task)) {
                  <button
                    (click)="updateTaskStatus(task.id, taskStatus.InProgress)"
                    class="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition text-xs font-medium border border-blue-200"
                    title="Mark as In Progress"
                  >
                    In Progress
                  </button>
                  } @if (canMarkCompleted(task)) {
                  <button
                    (click)="updateTaskStatus(task.id, taskStatus.Completed)"
                    class="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition text-xs font-medium border border-green-200"
                    title="Mark as Completed"
                  >
                    Complete
                  </button>
                  }
                </div>
              </td>
            </tr>
            }
          </tbody>
        </table>
      </div>
      }
    </div>
  `,
  styles: ``,
})
export class TasksList implements OnInit, OnDestroy {
  tasks$!: Observable<Task[]>;
  filteredTasks: Task[] = [];
  selectedFilter: TaskStatus | 'All' = 'All';
  taskStatuses = ['All', ...Object.values(TaskStatus)];
  readonly taskStatus = TaskStatus;

  private destroy$ = new Subject<void>();

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.tasks$ = this.taskService.getTasks();
    console.log(this.tasks$);

    this.tasks$.pipe(takeUntil(this.destroy$)).subscribe((tasks) => {
      this.applyFilter(tasks);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onFilterChange(filter: string): void {
    this.selectedFilter = filter as TaskStatus | 'All';
    this.taskService
      .getTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe((tasks) => {
        this.applyFilter(tasks);
      });
  }

  private applyFilter(tasks: Task[]): void {
    if (this.selectedFilter === 'All') {
      this.filteredTasks = tasks;
    } else {
      this.filteredTasks = tasks.filter((task) => task.status === this.selectedFilter);
    }
  }

  updateTaskStatus(taskId: number, newStatus: TaskStatus): void {
    this.taskService.updateTaskStatus(taskId, newStatus);
  }

  getStatusClass(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.Pending:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case TaskStatus.InProgress:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case TaskStatus.Completed:
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  canMarkInProgress(task: Task): boolean {
    return task.status !== TaskStatus.InProgress;
  }

  canMarkCompleted(task: Task): boolean {
    return task.status !== TaskStatus.Completed;
  }
}
