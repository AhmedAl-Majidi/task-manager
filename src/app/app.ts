import { Component, signal } from '@angular/core';
import { AddTask } from './components/add-task';
import { TasksList } from './components/tasks-list';

@Component({
  selector: 'app-root',
  imports: [AddTask, TasksList],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('Task Manager');
}
