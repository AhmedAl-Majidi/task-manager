import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskStatus } from '../models/task.model';
import { TaskService } from '../services/task-service';

@Component({
  selector: 'app-add-task',
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 class="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">Add New Task</h2>

      @if (showSuccess) {
      <div class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
        Task added successfully!
      </div>
      }

      <div [formGroup]="taskForm" class="space-y-4">
        <div>
          <label for="title" class="block text-sm font-medium text-gray-700 mb-2"> Title * </label>
          <input
            id="title"
            type="text"
            formControlName="title"
            placeholder="Enter task title"
            class="w-full px-4 py-2 border rounded-lg"
            [class.border-red-500]="title?.invalid && title?.touched"
            [class.border-gray-300]="!title?.invalid || !title?.touched"
          />
          @if (title?.invalid && title?.touched) {
          <div class="mt-1 text-sm text-red-600">
            @if (title?.errors?.['required']) {
            <span>Title is required</span>
            } @if (title?.errors?.['minlength']) {
            <span>Title must be at least 3 characters</span>
            }
          </div>
          }
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            formControlName="description"
            rows="4"
            placeholder="Enter task description"
            class="w-full px-4 py-2 border rounded-lg"
            [class.border-red-500]="desc?.invalid && desc?.touched"
            [class.border-gray-300]="!desc?.invalid || !desc?.touched"
          ></textarea>
          @if (desc?.invalid && desc?.touched) {
          <div class="mt-1 text-sm text-red-600">
            @if (desc?.errors?.['required']) {
            <span>Description is required</span>
            }
          </div>
          }
        </div>

        <div>
          <label for="status" class="block text-sm font-medium text-gray-700 mb-2"> Status </label>
          <select
            id="status"
            formControlName="status"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
          >
            @for (statusOption of taskStatuses; track statusOption) {
            <option [value]="statusOption">
              {{ statusOption }}
            </option>
            }
          </select>
        </div>

        <button
          type="button"
          (click)="onSubmit()"
          class="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium flex items-center justify-center gap-2"
        >
          Add Task
        </button>
      </div>
    </div>
  `,
  styles: ``,
})
export class AddTask implements OnInit {
  taskForm!: FormGroup;
  taskStatuses = Object.values(TaskStatus);
  showSuccess = false;

  constructor(private fb: FormBuilder, private taskService: TaskService) {}

  ngOnInit(): void {
    this.createForm();
  }

  private createForm(): void {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required]],
      status: [TaskStatus.Pending, [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const taskData = this.taskForm.value;
      console.log(taskData);

      this.taskService.addTask(taskData);

      // Reset
      this.taskForm.reset({ status: TaskStatus.Pending });
      this.showSuccess = true;
    } else {
      Object.keys(this.taskForm.controls).forEach((key) => {
        this.taskForm.get(key)?.markAsTouched();
      });
    }
  }

  get title() {
    return this.taskForm.get('title');
  }

  get desc() {
    return this.taskForm.get('description');
  }

  get status() {
    return this.taskForm.get('status');
  }
}
