# TP 02 — Réponses : SimpleTask en NgModules

Toutes les erreurs ci-dessous ont été provoquées réellement avec `ng build` (Angular CLI 22.3),
puis annulées ; chaque correction fait repasser le build.

## 1. Questions rapides

### 5.1 — Pourquoi `Header`, `User` et `Tasks` sont-ils dans `imports` et non dans `declarations` ?

À ce stade, ces trois composants sont encore **standalone**. Un composant standalone ne
s'appartient qu'à lui-même : il ne peut être déclaré dans aucun module (sinon NG6008). Pour le
rendre utilisable dans un template d'un module, on l'**importe**, comme on importerait un module.
Seul `App`, passé en `standalone: false`, appartient à `AppModule` et va donc dans `declarations`.

### 5.2 — Quel module fournit maintenant le pipe `date` à `Task` ?

C'est **`BrowserModule`**. Il réexporte `CommonModule`, qui contient les pipes et directives de
base (`date`, `currency`, `NgClass`…). `Task` étant déclaré dans `AppModule`, son template voit tout
ce qu'exportent les modules importés par `AppModule`, donc `DatePipe`.

### 5.5 — Pourquoi `AppModule` doit-il importer `SharedModule` alors que `TasksModule` l'importe déjà ?

Parce que les imports **ne sont pas transitifs**. Le template de `User`, déclaré dans `AppModule`,
utilise `<app-card>`. `AppModule` voit seulement ce qu'exportent ses imports directs ; or
`TasksModule` n'exporte que `Tasks`, pas `SharedModule` ni `Card`. Sans import direct de
`SharedModule`, `user.html` échoue avec NG8001.

## 2. Exercice 5.3 — Les 4 erreurs classiques

| # | Faute | Message | Explication | Correction |
|---|-------|---------|-------------|------------|
| a | `Header` retiré des `declarations` de `AppModule` | `NG8001: 'app-header' is not a known element:` | Un template ne voit que les composants déclarés dans son module ou exportés par un module importé. `Header` n'est plus ni l'un ni l'autre, donc `<app-header>` dans `app.html` est inconnu. | Remettre `Header` dans les `declarations` de `AppModule`. |
| b | `FormsModule` retiré des `imports` de `AppModule` | `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'.` | La directive `ngModel` (et `NgForm` pour `ngSubmit`) appartient à `FormsModule`. Sans lui, Angular prend `[(ngModel)]` pour une propriété DOM inexistante (erreur répétée pour le `textarea` et le second `input`). | Réimporter `FormsModule` dans le module qui déclare `NewTask`. |
| c | Ligne `standalone: false` supprimée de `Card` (laissé dans `declarations`) | `NG6008: Component Card is standalone, and cannot be declared in an NgModule. Did you mean to import it instead?` | En Angular 22, un composant est standalone par défaut. Un composant standalone ne peut pas être déclaré dans un module : il s'importe. | Remettre `standalone: false` (ou passer `Card` de `declarations` à `imports`). |
| d | `Card` déclaré dans `AppModule` **et** dans `DemoModule` | `NG6007: The Component 'Card' is declared by more than one NgModule.` | Un composant non standalone est déclaré dans **un et un seul** module ; le compilateur analyse tous les fichiers, même si `DemoModule` n'est importé nulle part. | Supprimer la déclaration en double (dossier `demo/` supprimé). Pour partager `Card`, le déclarer dans un seul module qui l'exporte. |

## 3. Exercice 5.4 — Expérience : `exports: [Card]` retiré du `SharedModule`

- **Code d'erreur** : `NG8001: 'app-card' is not a known element:`
- **Templates en cause** : `src/app/user/user.html` et `src/app/tasks/task/task.html` (les deux
  templates qui utilisent `<app-card>`, déclarés dans `AppModule` à ce moment-là).
- **Pourquoi** : `Card` est déclaré dans `SharedModule` mais ce qui n'est pas exporté reste privé au
  module ; importer `SharedModule` ne donne alors accès à rien.

## 4. Exercice 5.6 — Tableau de visibilité

État des modules (fin de l'exercice 5.5) :

- `AppModule` : déclare `App`, `Header`, `User` ; importe `BrowserModule`, `SharedModule`,
  `TasksModule`.
- `SharedModule` : déclare et exporte `Card`.
- `TasksModule` : déclare `Tasks`, `Task`, `NewTask` ; importe `CommonModule`, `FormsModule`,
  `SharedModule` ; exporte uniquement `Tasks`.

| Template de… (module) | `<app-card>` | `<app-task>` | `<app-new-task>` | `<app-tasks>` |
|---|:---:|:---:|:---:|:---:|
| App (AppModule) | Oui | **Non** (1) | **Non** (1) | Oui |
| User (AppModule) | Oui | **Non** (1) | **Non** (1) | Oui |
| Tasks (TasksModule) | Oui | Oui | Oui | Oui (2) |
| Card (SharedModule) | Oui (3) | **Non** (4) | **Non** (4) | **Non** (4) |

**Justification des « Non » :**

1. **App / User → `<app-task>`, `<app-new-task>`** : `Task` et `NewTask` sont déclarés dans
   `TasksModule`, qui ne les exporte pas. Un module importateur ne voit que ce qui est **exporté**.
2. *(Oui)* `Tasks` est déclaré dans `TasksModule` : un template voit les éléments déclarés dans son
   propre module, y compris son propre composant. Le compilateur l'accepte (à l'exécution, ce serait
   une récursion infinie).
3. *(Oui)* `Card` est déclaré dans `SharedModule`, donc visible de son propre template.
4. **Card → `<app-task>`, `<app-new-task>`, `<app-tasks>`** : `SharedModule` n'importe aucun
   module ; il ne voit que ce qu'il déclare (`Card`). Les dépendances vont dans un seul sens : le
   module partagé ne connaît pas les modules qui l'utilisent.

**Vérification au compilateur** (balise ajoutée à la fin du template, `ng build`, puis
`git checkout`) : les 7 cases « Non » donnent toutes l'erreur prévue, aucune prédiction n'était
fausse.

| Template | Balise ajoutée | Code obtenu |
|---|---|---|
| `app.html` | `<app-task />` | NG8001 |
| `app.html` | `<app-new-task />` | NG8001 |
| `user/user.html` | `<app-task />` | NG8001 |
| `user/user.html` | `<app-new-task />` | NG8001 |
| `shared/card/card.html` | `<app-task />` | NG8001 |
| `shared/card/card.html` | `<app-new-task />` | NG8001 |
| `shared/card/card.html` | `<app-tasks />` | NG8001 |

## 5. Exercice 5.7 — Pourquoi la cohabitation permet une migration progressive

Un module peut **importer** un composant standalone et le **réexporter** : pour les modules
importateurs, rien ne change, ils continuent d'importer `SharedModule` et voient toujours
`<app-card>`. Dans un gros projet, on peut donc convertir un composant à la fois en standalone, en
le déplaçant de `declarations` vers `imports` / `exports` de son module, sans toucher aux autres
modules ni aux templates. L'application compile et fonctionne à chaque étape ; on peut tester,
livrer et revenir en arrière composant par composant, puis supprimer les modules vidés à la fin.

## 6. Exercice 5.8 — Comparaison des tailles de bundle

Valeurs de la ligne `main-*.js` de `ng build` (production) :

| Projet | Raw size | Estimated transfer size |
|---|---:|---:|
| TP 01 (standalone) | 197,93 kB | 55,83 kB |
| TP 02 (NgModules) | 204,64 kB | 57,28 kB |
| Écart | +6,71 kB (+3,4 %) | +1,45 kB (+2,6 %) |

L'écart est **faible**. Le contenu fonctionnel est le même (mêmes composants, mêmes templates,
même service) : grâce à la compilation AOT, seuls les pipes et directives réellement utilisés dans
les templates sont embarqués, même si on importe `CommonModule` ou `FormsModule` en entier. Les
kilo-octets en plus viennent de l'architecture elle-même : le chemin de démarrage
`platformBrowser().bootstrapModule()` (création de l'injecteur de module, `BrowserModule`,
`ApplicationModule`) et les définitions des quatre modules (`AppModule`, `SharedModule`,
`TasksModule`, plus les métadonnées d'injection). Le passage aux NgModules n'a donc pas changé ce
que l'application fait, seulement un peu de code de démarrage.

Le test de référence (sélection, ajout, « Terminer », F5) passe à l'identique après chaque
exercice ; `ng build` ne produit ni erreur ni avertissement.

## 7. Questions de compréhension

### 1. `declarations`, `imports`, `exports`

- **`declarations`** : ce qui **appartient** au module, les composants, directives et pipes non
  standalone qu'il compile. Leurs templates sont compilés dans le contexte de ce module.
- **`imports`** : ce dont **les templates de mes déclarations ont besoin** venant d'ailleurs :
  d'autres modules (dont on récupère les exports) ou des éléments standalone.
- **`exports`** : ce que le module **rend visible** aux modules qui l'importent. Tout ce qui n'est
  pas exporté reste privé.

### 2. Pourquoi un composant ne peut pas être déclaré dans deux modules ? Comment le partager ?

La déclaration fixe le **contexte de compilation** du composant : son template est compilé avec ce
que voit son module. Avec deux modules, il y aurait deux contextes possibles, donc deux
interprétations du même template ; Angular l'interdit (NG6007). Pour partager un composant, on le
déclare dans **un seul** module (souvent un `SharedModule`) qui l'**exporte**, et les autres modules
importent ce module. On peut aussi le rendre standalone et l'importer directement là où on en a
besoin.

### 3. Pourquoi `BrowserModule` uniquement dans `AppModule` ?

`BrowserModule` fournit les services nécessaires pour **démarrer et faire tourner l'application
dans le navigateur** (rendu DOM, gestion des événements, sanitizer, etc.). Ils ne doivent être
installés qu'une fois, par le module racine ; Angular lève une erreur si `BrowserModule` est chargé
une seconde fois (dans un module lazy-loadé par exemple). Dans un feature module, on importe
**`CommonModule`** à la place : il apporte les pipes et directives de base (`date`, `NgClass`…)
sans les services de démarrage.

### 4. « Les imports ne sont pas transitifs »

Si A importe B et que B importe C, A ne voit **pas** automatiquement ce qu'exporte C : il ne voit
que ce que B exporte. Ici, `AppModule` importe `TasksModule`, qui importe `SharedModule`. Mais
`TasksModule` n'exporte que `Tasks` ; il ne réexporte pas `SharedModule`. `AppModule` ne voit donc
pas `<app-card>` par ce chemin, et doit importer `SharedModule` lui-même pour que `user.html`
compile. (B pourrait rendre C visible en le mettant aussi dans ses `exports`, mais c'est un choix
explicite.)

### 5. Pourquoi `TasksModule` n'exporte pas `Task` et `NewTask` ?

Ce sont des **détails d'implémentation** de la fonctionnalité « tâches » : seul `Tasks` est utilisé
par `App`. En ne les exportant pas, on définit une **API publique minimale** : le reste de
l'application ne peut pas en dépendre (NG8001 si on essaie, cf. 5.6). On peut donc les renommer,
les découper ou les supprimer sans risque de casser d'autres modules ; la fonctionnalité est
encapsulée comme une boîte noire, ce qui facilite la maintenance et le travail en équipe.

### 6. `TasksService` n'apparaît dans aucun `providers`

`@Service()` équivaut à `@Injectable({ providedIn: 'root' })` : le service s'enregistre lui-même
auprès de l'**injecteur racine** dès qu'il est injecté quelque part. Il est donc disponible partout,
en une seule instance, sans être listé dans un module (et il est éliminé du bundle s'il n'est jamais
utilisé).

Si on l'ajoutait aussi dans les `providers` de `TasksModule` : comme `TasksModule` est importé de
façon **eager** (non lazy), ses providers sont fusionnés dans l'injecteur racine de l'application.
Il y aurait toujours une seule instance, l'ajout serait simplement **redondant**. En revanche, si
`TasksModule` était chargé en **lazy loading**, il aurait son propre injecteur enfant : on
obtiendrait une **seconde instance** de `TasksService`, avec un état séparé (tâches désynchronisées
entre les parties de l'application). Même effet, en pire, dans les `providers` d'un composant : une
instance par composant.

### 7. L'application est-elle zoneless ?

**Oui.** Angular 22 est zoneless par défaut, y compris avec `bootstrapModule()` : `zone.js` n'est
ni installé (`package.json`), ni dans les `polyfills` d'`angular.json`. Les vues se mettent à jour
grâce aux signals et aux événements de template. Pour utiliser `zone.js`, il aurait fallu :

1. l'installer (`npm install zone.js`) ;
2. l'ajouter dans `angular.json`, cible `build` : `"polyfills": ["zone.js"]` ;
3. ajouter `provideZoneChangeDetection()` dans les `providers` de `AppModule`.

### 8. Situations professionnelles

NgModules :

1. **Maintenir ou faire évoluer une application existante** écrite avant Angular 14-17 (le cas du
   contexte de ce TP) : il faut lire, corriger et étendre ses modules, souvent pendant une
   migration progressive.
2. **Utiliser ou publier une bibliothèque** qui expose encore des NgModules (anciennes versions
   d'Angular Material, bibliothèques internes d'entreprise, `RouterModule.forRoot()` dans un vieux
   code) : il faut savoir importer ces modules et comprendre leurs `providers` et `exports`.

Standalone : pour **un nouveau projet** (ou une nouvelle fonctionnalité isolée), on choisit le
standalone, recommandé par Angular depuis la v17 et par défaut en v22 : moins de code, dépendances
visibles directement dans chaque composant, lazy loading plus simple au niveau du composant.
