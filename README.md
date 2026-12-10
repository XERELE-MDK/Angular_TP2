# SimpleTask in NgModules — Angular TP 02

This is Angular lab 02 (TP 02): the SimpleTask app from [lab 01](https://github.com/XERELE-MDK/Angular_TP1),
migrated from standalone components to an NgModule-based architecture. Only the architecture
changes: the app behaves exactly as before (select a team member, add and complete tasks, tasks
kept in `localStorage`).

## What the lab covers

- The `declarations`, `imports`, `exports`, `providers` and `bootstrap` metadata of `@NgModule`
- A root `AppModule` started with `platformBrowser().bootstrapModule()`
- Components converted to `standalone: false` and declared in a module
- Reading the typical module errors: NG8001, NG8002, NG6007, NG6008
- A `SharedModule` and a feature module (`TasksModule`) with a minimal public API
- Standalone components and NgModules working together

Each exercise has its own commit.

## Module structure

```
src/
├── main.ts                     platformBrowser().bootstrapModule(AppModule)
└── app/
    ├── app-module.ts           AppModule: declares App, Header, User
    │                           imports BrowserModule, SharedModule, TasksModule
    ├── shared/
    │   ├── shared-module.ts    SharedModule: imports and re-exports Card (standalone)
    │   └── card/
    └── tasks/
        ├── tasks-module.ts     TasksModule: declares Tasks, Task, NewTask; exports Tasks only
        ├── tasks.service.ts    TasksService (@Service(), root injector)
        ├── task/
        └── new-task/
```

The answers to the lab questions are in [REPONSES.md](REPONSES.md) (in French).

## Getting started

Requirements: Node.js LTS and the Angular CLI 22.

```bash
npm install
npm start
```

Then open `http://localhost:4200/`.

To build for production:

```bash
npm run build
```

The output goes to `dist/simple-task/browser/`.

## Notes

The images in `public/` (`task-management-logo.png`, `users/user-*.jpg`) are placeholders. Replace
them with the files from the lab resources.
