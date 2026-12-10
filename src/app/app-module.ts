import { LOCALE_ID, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { BrowserModule } from '@angular/platform-browser';
import { App } from './app';
import { Header } from './header/header';
import { User } from './user/user';
import { SharedModule } from './shared/shared-module';
import { TasksModule } from './tasks/tasks-module';

registerLocaleData(localeFr);

@NgModule({
  declarations: [App, Header, User],
  imports: [BrowserModule, SharedModule, TasksModule],
  providers: [provideBrowserGlobalErrorListeners(), { provide: LOCALE_ID, useValue: 'fr' }],
  bootstrap: [App],
})
export class AppModule {}
