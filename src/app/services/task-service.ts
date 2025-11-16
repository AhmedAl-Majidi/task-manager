import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { Task, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);

  private nextId = 0;

  public tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  private readonly destroyRef = inject(DestroyRef);

  constructor() {}

  getTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  getTasksByStatus(status: TaskStatus | 'All'): Observable<Task[]> {
    return this.tasks$.pipe(
      map((tasks) => (status === 'All' ? tasks : tasks.filter((task) => task.status === status))),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    );
  }

  addTask(task: Omit<Task, 'id'>) {
    const newTask: Task = {
      ...task,
      id: this.nextId++,
    };
    const currentTasks = this.tasksSubject.value;
    this.tasksSubject.next([...currentTasks, newTask]);
  }

  updateTaskStatus(id: number, status: TaskStatus) {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = currentTasks.map((task) => (task.id === id ? { ...task, status } : task));
    this.tasksSubject.next(updatedTasks);
  }

  deleteTask(id: number) {
    const currentTasks = this.tasksSubject.value;
    const filteredTasks = currentTasks.filter((task) => task.id !== id);
    this.tasksSubject.next(filteredTasks);
  }
}
