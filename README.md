# EduSpace — Portail Scolaire Numérique

Application web de gestion scolaire développée avec **Angular 18**. Elle permet aux élèves, parents et administrateurs de gérer l'ensemble des informations liées à la scolarité depuis un portail unique et responsive.

---

## Fonctionnalités

### Page d'accueil publique (`/`)
- Présentation de l'établissement (hero, statistiques, services)
- Section actualités et informations
- Formulaire de contact
- Menu de navigation avec liste déroulante **Mon Espace** (Élève / Parent / Administration)

### Espace authentifié (`/app/...`)
Accessible après connexion via `/login`, avec une sidebar de navigation adaptée au rôle.

| Fonctionnalité | Élève | Parent | Admin |
|---|:---:|:---:|:---:|
| Tableau de bord | ✓ | ✓ | ✓ |
| Emploi du temps (navigation semaine) | ✓ | ✓ | ✓ |
| Notes & Résultats | ✓ | ✓ | ✓ |
| Absences | ✓ | ✓ | ✓ |
| Bibliothèque | ✓ | — | ✓ |
| Paiements | ✓ | ✓ | ✓ |
| Messagerie | ✓ | ✓ | ✓ |
| Documents administratifs | ✓ | ✓ | ✓ |
| Saisie des notes (3 notes/matière) | — | — | ✓ |
| Configuration des pondérations | — | — | ✓ |
| Gestion des utilisateurs | — | — | ✓ |

---

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Élève | `lucas.martin@ecole.fr` | `eleve123` |
| Parent | `marie.martin@email.fr` | `parent123` |
| Admin | `admin@ecole.fr` | `admin123` |

---

## Architecture du projet

```
src/app/
├── core/
│   ├── guards/          # authGuard, adminGuard
│   ├── models/          # Interfaces TypeScript (User, Grade, Schedule, ...)
│   └── services/        # AuthService, ScheduleService, GradeConfigService, ...
├── features/
│   ├── landing/         # Page d'accueil publique
│   ├── auth/login/      # Page de connexion
│   ├── dashboard/       # Tableau de bord
│   ├── schedule/        # Emploi du temps avec navigation par semaine
│   ├── grades/          # Notes avec saisie structurée et pondération configurable
│   ├── absences/        # Gestion des absences
│   ├── library/         # Bibliothèque
│   ├── payments/        # Paiements
│   ├── messages/        # Messagerie
│   ├── documents/       # Documents administratifs
│   └── admin/users/     # Gestion des utilisateurs (admin)
└── shared/
    └── layout/          # Shell de l'application (sidebar + topbar)
```

### Routes

| Route | Accès | Description |
|---|---|---|
| `/` | Public | Page d'accueil |
| `/login` | Public | Connexion |
| `/app/dashboard` | Authentifié | Tableau de bord |
| `/app/schedule` | Authentifié | Emploi du temps |
| `/app/grades` | Authentifié | Notes |
| `/app/absences` | Authentifié | Absences |
| `/app/library` | Authentifié | Bibliothèque |
| `/app/payments` | Authentifié | Paiements |
| `/app/messages` | Authentifié | Messagerie |
| `/app/documents` | Authentifié | Documents |
| `/app/admin/users` | Admin uniquement | Gestion utilisateurs |

---

## Système de notes (Admin)

L'administrateur peut saisir **3 notes par matière** (Devoir 1, Devoir 2, Examen) et configurer leur **pondération** (ex : 30% / 30% / 40%). La moyenne pondérée est calculée automatiquement et affichée pour les élèves et parents.

---

## Stack technique

- **Framework** : Angular 18 (Standalone Components, Signals, Control Flow)
- **Styles** : CSS natif avec propriétés personnalisées (variables CSS), entièrement responsive
- **State** : Angular Signals (`signal`, `computed`)
- **Routing** : Angular Router avec lazy loading et guards fonctionnels
- **Données** : Mock data en mémoire (pas de backend)

---

## Lancer le projet

```bash
# Installer les dépendances
npm install

# Serveur de développement
ng serve
# → http://localhost:4200

# Build de production
ng build
```
