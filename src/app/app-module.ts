import { LOCALE_ID, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { App } from './app';
import { Header } from './header/header';
import { User } from './user/user';
import { Tasks } from './tasks/tasks';
import { Task } from './tasks/task/task';
import { NewTask } from './tasks/new-task/new-task';
import { SharedModule } from './shared/shared-module';

registerLocaleData(localeFr);

@NgModule({
  declarations: [App, Header, User, Tasks, Task, NewTask],
  imports: [BrowserModule, FormsModule, SharedModule],
  providers: [provideBrowserGlobalErrorListeners(), { provide: LOCALE_ID, useValue: 'fr' }],
  bootstrap: [App],
})
export class AppModule {}
