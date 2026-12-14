# Second Life Energy

Educational web platform that gives electronic materials and components a second life through reuse in kits, activities and learning resources.

This is a school project developed by 2nd-year DAW-T students at IES El Rincón (modules DOR and DSW), based on the specifications of the "Second Life Energy" project coordinated at IES La Guancha. Approved by the Directorate-General for Vocational Training and Special Regime Education — Resolution No. 292/2026 (Volume 1, Book 570, 30/06/2026).

It contains:
* Frontend:
    - Built with React + TypeScript + Vite + Tailwind CSS v4.
    - Connects to the backend via REST API, using JWT Bearer authentication.
    - Public area, responsive and accessible, built from the Figma prototype: home, catalog of recovered kits and components with their detail pages, "My request" (simulated, no payments), library of educational resources, Q&A forum (public reading), simulators, invitation access and contact.
    - Restricted management area for invited users, after login: own resources (teachers), kit review (teachers and authorized students), users and invitations, and a global management area for the administration (articles, categories, resources, simulations, users, invitations, roles and audit logs).
    - Shared UI components (buttons, badges, form fields, cards, dialogs…) shown together in the test page `/componentes`.
* Backend:
    - Built with Node.js + Express + TypeScript + Sequelize + PostgreSQL.
    - It provides REST API endpoints for the frontend, one module per entity (model, service, controller and routes).
    - JWT authentication, with permissions checked on the server.
    - Middleware for Role-Based Access Control (RBAC) to manage user permissions.
    - End-points documented and tested with BRUNO (`backend/docs/bruno/second-life-energy/`, OpenCollection YAML format). Run `Auth > login` first: it saves the token used by the other requests.
    - Docker Compose deployment (frontend with Caddy and automatic HTTPS, backend, PostgreSQL and a daily backup) and a GitHub Actions pipeline.
    - 26 tables.
    - Sequelize migrations and seeders for database initialization. Demo users use the password `Demo1234!`.
    - Sequelize models for each table with relationships.
    - Sequelize queries for CRUD operations, and eager loading for related data.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You need a working environment with:
* [Git](https://git-scm.com) - You can install it from https://git-scm.com/downloads.
* [Node](https://nodejs.org) - Node.js 22.12+ with npm, from https://nodejs.org/es/download/.
* [PostgreSQL](https://www.postgresql.org/download/) - Make sure the PostgreSQL server is running before starting the backend.
* [BRUNO](https://www.usebruno.com/download) - To test the API endpoints.

### Installing

Clone this project:

```
git clone --branch develop https://github.com/albertomerino3/second-life-energy.git
```

Now install all dependencies.

```
cd second-life-energy/frontend
npm ci
cd ../backend
npm ci
```

Edit backend/.env.development to set the database connection parameters (local values: `localhost:5432`, user `postgres`, password `1234`). In production the variables come from the environment (see `.env.production.example`).

Copy the frontend/.env.example file to frontend/.env and edit it to set the backend url. (the default is http://localhost:3000/api)

```
cd ../frontend
cp .env.example .env
```

Create the database in PostgreSQL and run the migrations and seeders to initialize it.

```
cd ../backend
npm run db:create
npm run db:migrate
npm run db:seed
```

Run the project to see the resulting page, with one terminal for the backend and another one for the frontend:

```
cd second-life-energy/backend
npm run dev
```

```
cd second-life-energy/frontend
npm run dev
```

You can now access the frontend at http://localhost:5173 and the backend at http://localhost:3000/api, for example http://localhost:3000/api/articles.

Enjoy!

## Deployment with Docker (IsardVDI)

The production environment runs with Docker Compose (`compose.yaml`), following the IsardVDI deployment guide:

* `frontend`: the React build served by [Caddy](https://caddyserver.com/). Caddy also forwards `/api` and `/images` to the backend and gets the SSL certificate automatically.
* `backend`: the Express API (`backend/Dockerfile`), configured with the root `.env` file.
* `db`: PostgreSQL 17, with its data in the `postgres_data` volume.
* `backup`: makes a `pg_dump` of the database every 24 hours in the `backups/` folder and keeps the last `BACKUP_KEEP_DAYS` days.

On the IsardVDI machine, with Docker and Docker Compose installed, clone the project and create the `.env` file from the example:

```
git clone https://github.com/albertomerino3/second-life-energy.git
cd second-life-energy
cp .env.example .env
```

Edit `.env`:
* Generate a secure value for `JWT_SECRET` and `DB_PASSWORD` with `openssl rand -hex 32`. The `.env` file is ignored by Git and by Docker, so the secrets never go to the repository.
* `SITE_ADDRESS=:80` serves the web only over HTTP (local tests or access by IP). To get HTTPS, point a domain to the machine (for example a free one from a dynamic DNS service) and set `SITE_ADDRESS=your-domain.dyndns.org`: Caddy requests the certificate and serves the web on port 443.

From the root of the project run the following (use `sudo` if you don't have enough permissions):

```
docker compose build
docker compose up -d --wait db
docker compose run --rm backend npm run db:migrate
docker compose run --rm backend npm run db:seed
docker compose up -d
```

The web is now available at `http://<machine-ip>` (or `https://your-domain.dyndns.org`) and the API at `/api`, for example `/api/articles`.

Useful commands:

```
docker compose ps
docker compose logs -f backend
docker compose down
```

To restore a backup:

```
docker compose exec -T db pg_restore -U <DB_USER> -d <DB_NAME> --clean < backups/<file>.dump
```

To update the deployment after new changes, run `git pull`, `docker compose build`, `docker compose run --rm backend npm run db:migrate` and `docker compose up -d`.

## Continuous Integration

`.github/workflows/ci.yml` runs on every push and pull request to `develop`, `staging` and `main`:

* Backend: installs the dependencies, checks the types, runs the migrations and seeders on a clean PostgreSQL database and builds the API.
* Frontend: installs the dependencies, runs the linter (oxlint) and builds the application.

## ER Diagram

The database has 26 tables. Many-to-many relationships (users and roles, roles and permissions, kits and components...) use their own join tables.

```mermaid
erDiagram
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : assignedTo
    Role ||--o{ RolePermission : includes
    Permission ||--o{ RolePermission : grants
    User ||--o{ Invitation : sends
    Role ||--o{ Invitation : assigns
    ArticleCategory |o--o{ ArticleCategory : hasSubcategories
    ArticleCategory ||--o{ Article : classifies
    User ||--o{ Article : creates
    Article ||--o{ KitComponent : kit
    Article ||--o{ KitComponent : component
    Article ||--o{ ArticleImage : has
    Article ||--o{ StockMovement : tracks
    User ||--o{ StockMovement : records
    Request ||--|{ RequestItem : contains
    Article ||--o{ RequestItem : requestedIn
    User ||--o{ Resource : authors
    Resource ||--o{ ResourceTag : has
    Tag ||--o{ ResourceTag : categorizes
    Article ||--o{ ArticleResource : linkedTo
    Resource ||--o{ ArticleResource : linkedTo
    ForumCategory ||--o{ Question : contains
    User ||--o{ Question : posts
    Question ||--o{ Answer : receives
    User ||--o{ Answer : writes
    Answer |o--o| Question : acceptedAsSolution
    User ||--o{ Moderation : performs
    Question |o--o{ Moderation : moderatedBy
    Answer |o--o{ Moderation : moderatedBy
    Simulation ||--o{ SimulationArticle : uses
    Article ||--o{ SimulationArticle : associatedWith
    Simulation ||--o{ SimulationResource : uses
    Resource ||--o{ SimulationResource : associatedWith
    Article ||--o{ ArticleReview : receives
    User ||--o{ ArticleReview : reviews
    User |o--o{ AuditLog : generates

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        boolean isActive
        string filename
        datetime createdAt
        datetime updatedAt
    }

    Role {
        int id PK
        string name UK
        string description
    }

    Permission {
        int id PK
        string code UK
        string description
    }

    UserRole {
        int userId PK, FK
        int roleId PK, FK
        datetime assignedAt
    }

    RolePermission {
        int roleId PK, FK
        int permissionId PK, FK
    }

    Invitation {
        int id PK
        int invitedById FK
        int roleId FK
        string email
        string tokenHash UK
        datetime expiresAt
        datetime usedAt
        datetime createdAt
    }

    ArticleCategory {
        int id PK
        string name UK
        string description
        int parentCategoryId FK
    }

    Article {
        int id PK
        int categoryId FK
        int createdById FK
        string name
        string description
        string type
        string specifications
        int stock
        string status
        datetime createdAt
        datetime updatedAt
    }

    KitComponent {
        int kitId PK, FK
        int componentId PK, FK
        int quantity
    }

    ArticleImage {
        int id PK
        int articleId FK
        string url
        string altText
        int sortOrder
    }

    StockMovement {
        int id PK
        int articleId FK
        int userId FK
        string type
        int quantity
        string reason
        datetime createdAt
    }

    Request {
        int id PK
        string reference UK
        string contactName
        string contactEmail
        string notes
        string status
        datetime createdAt
    }

    RequestItem {
        int id PK
        int requestId FK
        int articleId FK
        int quantity
    }

    Resource {
        int id PK
        int authorId FK
        string title
        string description
        string type
        string topic
        string difficulty
        string url
        string status
        datetime publishedAt
        datetime createdAt
    }

    Tag {
        int id PK
        string name UK
        string slug UK
    }

    ResourceTag {
        int resourceId PK, FK
        int tagId PK, FK
    }

    ArticleResource {
        int articleId PK, FK
        int resourceId PK, FK
    }

    ForumCategory {
        int id PK
        string name UK
        string description
    }

    Question {
        int id PK
        int categoryId FK
        int authorId FK
        int acceptedAnswerId FK
        string title
        string content
        string status
        datetime createdAt
    }

    Answer {
        int id PK
        int questionId FK
        int authorId FK
        string content
        string status
        datetime createdAt
    }

    Moderation {
        int id PK
        int moderatorId FK
        int questionId FK
        int answerId FK
        string action
        string reason
        datetime createdAt
    }

    Simulation {
        int id PK
        string title
        string description
        string platform
        string url
        string objectives
        string materials
    }

    SimulationArticle {
        int simulationId PK, FK
        int articleId PK, FK
    }

    SimulationResource {
        int simulationId PK, FK
        int resourceId PK, FK
    }

    ArticleReview {
        int id PK
        int articleId FK
        int reviewerId FK
        string decision
        string comments
        datetime createdAt
    }

    AuditLog {
        int id PK
        int userId FK
        string entity
        int entityId
        string action
        json previousValues
        json newValues
        datetime createdAt
    }
```

## RBAC Permissions Matrix
Roles as defined in `database/seeders/…-seed-roles.js`: `admin` (Administración), `teacher` (Docente), `student` (Alumnado) and `guest` (Visitante). They appear in uppercase in the tables. A logged-in user also keeps the `guest` permissions, so the public pages work with or without a token.

These permissions are loaded by `…-seed-permissions.js` and assigned in `…-seed-role-permissions.js`. The conditions in the footnotes (own records, authorized students, delegated permissions) cannot be expressed with a permission alone, so they must be checked in the service.

### Épica 1 (Sebastián)
HU-01: Infrastructure and application base.

This user story does not define permissions on any entity: it covers the repository (`main`, `staging` and `develop` branches), the CI/CD pipeline, the production environment in IsardVDI with Docker Compose and Caddy, and the environment variables (no secrets in the repository).

### Épica 2 (Sebastián)
HU-02: Home and public navigation.

This user story does not add new permissions: the home page and the navigation only show public data (kits, resources, forum and simulators) through the `:read` permissions of the other epics, so they are available to every role, including GUEST.

### Épica 2 (Alberto)
HU-03: Browse catalog and detail pages.

| Permission                | ADMIN | TEACHER | STUDENT | GUEST |
|---------------------------|:-----:|:-------:|:-------:|:-----:|
| article-categories:read   | ✅    | ✅      | ✅      | ✅¹   |
| article-categories:create | ✅²   | ❌      | ❌      | ❌    |
| article-categories:update | ✅²   | ❌      | ❌      | ❌    |
| article-categories:delete | ✅²   | ❌      | ❌      | ❌    |
| articles:read             | ✅    | ✅      | ✅      | ✅¹   |
| articles:create           | ✅    | ✅      | ✅³     | ❌    |
| articles:update           | ✅    | ✅⁴     | ✅³,⁴   | ❌    |
| articles:delete           | ✅⁵   | ❌      | ❌      | ❌    |
| article-images:read       | ✅    | ✅      | ✅      | ✅¹   |
| article-images:create     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| article-images:update     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| article-images:delete     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| kit-components:read       | ✅    | ✅      | ✅      | ✅¹   |
| kit-components:create     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| kit-components:update     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| kit-components:delete     | ✅    | ✅⁶     | ✅⁶     | ❌    |
| article-resources:read    | ✅    | ✅      | ✅      | ✅¹   |
| article-resources:create  | ✅    | ✅⁶     | ✅⁶     | ❌    |
| article-resources:update  | ✅    | ✅⁶     | ✅⁶     | ❌    |
| article-resources:delete  | ✅    | ✅⁶     | ✅⁶     | ❌    |

¹ The catalog is public (HU-03): visitors can browse, search and open the detail pages without an account. Out-of-stock articles stay visible but cannot be requested.

² Not stated in HU-03; categories are a shared catalogue, so only the administrator maintains them.

³ Only authorized students; their articles are created as drafts that must be reviewed before publication (HU-11). Students can only change the status to `draft` or `in_review` (send to review), never to `published`. The author is taken from the token.

⁴ Only their own articles; the administrator can edit all of them. Every status change is written to the audit log.

⁵ Out-of-stock articles must stay visible (HU-03), so changing the `status` is preferred over deleting; deleting should be the exception.

⁶ Images, components and related resources belong to the article, so they follow the same rules as `articles:update` (own articles; students only if authorized). They are lists, so whoever can edit the article can also remove entries. `article-resources` is a join table, so it has no update.

### Épica 3 (Alberto)
HU-04: Prepare "My request".

| Permission           | ADMIN | TEACHER | STUDENT | GUEST |
|----------------------|:-----:|:-------:|:-------:|:-----:|
| requests:read        | ✅¹   | ❌      | ❌      | ❌    |
| requests:create      | ✅    | ✅²     | ✅²     | ✅²   |
| requests:update      | ✅¹   | ❌      | ❌      | ❌    |
| requests:delete      | ✅³   | ❌      | ❌      | ❌    |
| request-items:read   | ✅¹   | ❌      | ❌      | ❌    |
| request-items:create | ✅    | ✅⁴     | ✅⁴     | ✅⁴   |
| request-items:update | ✅¹   | ❌      | ❌      | ❌    |
| request-items:delete | ✅¹   | ❌      | ❌      | ❌    |

¹ Only the administrator manages requests globally (HU-11).

² Open to everyone, including visitors: it is a demo request (no payments, nobody processes it) and does not require an account (HU-04, HU-05). The limits (1 unit per kit, 10 per component) and the availability check are business rules validated in the service.

³ Not stated in HU-04; requests are demo data, so deleting should be the exception.

⁴ Items are created together with their request. Adding, removing and emptying the selection, and keeping it after a reload, happen in the frontend before confirming, so they need no permission.

### Épica 3 (Celeste)
HU-05: Confirm a fictitious request.

| Permission           | ADMIN | TEACHER | STUDENT | GUEST |
|----------------------|:-----:|:-------:|:-------:|:-----:|
| requests:create      | ✅    | ✅¹     | ✅¹     | ✅¹   |
| requests:read        | ✅²   | ❌      | ❌      | ❌    |
| request-items:create | ✅    | ✅¹     | ✅¹     | ✅¹   |

¹ Anyone can confirm a demo request, without an account (HU-05). The form asks for name and email (notes are optional) and shows a review step before confirming. The request is saved as `confirmed` with an unmistakably fictitious reference (`DEMO-...`) generated by the server; nobody receives or processes it.

² Only the administrator can see the requests (HU-11). In demo mode the personal data is not sent to third parties.

### Épica 4 (Alexia)
HU-06: Access, profiles and invitations.

| Permission              | ADMIN | TEACHER | STUDENT | GUEST |
|-------------------------|:-----:|:-------:|:-------:|:-----:|
| users:read              | ✅    | ❌      | ❌      | ❌    |
| users:create            | ✅¹   | ❌      | ❌      | ❌    |
| users:update            | ✅    | ❌      | ❌      | ❌    |
| users:delete            | ✅²   | ❌      | ❌      | ❌    |
| roles:read              | ✅    | ❌      | ❌      | ❌    |
| roles:create            | ✅    | ❌      | ❌      | ❌    |
| roles:update            | ✅    | ❌      | ❌      | ❌    |
| roles:delete            | ✅    | ❌      | ❌      | ❌    |
| permissions:read        | ✅    | ❌      | ❌      | ❌    |
| permissions:create      | ✅    | ❌      | ❌      | ❌    |
| permissions:update      | ✅    | ❌      | ❌      | ❌    |
| permissions:delete      | ✅    | ❌      | ❌      | ❌    |
| user-roles:read         | ✅    | ❌      | ❌      | ❌    |
| user-roles:create       | ✅    | ❌      | ❌      | ❌    |
| user-roles:update       | ✅    | ❌      | ❌      | ❌    |
| user-roles:delete       | ✅    | ❌      | ❌      | ❌    |
| role-permissions:read   | ✅    | ❌      | ❌      | ❌    |
| role-permissions:create | ✅    | ❌      | ❌      | ❌    |
| role-permissions:delete | ✅    | ❌      | ❌      | ❌    |
| invitations:read        | ✅    | ✅³     | ❌      | ❌    |
| invitations:create      | ✅⁴   | ✅⁵     | ❌      | ❌    |
| invitations:update      | ✅    | ❌      | ❌      | ❌    |
| invitations:delete      | ✅    | ❌      | ❌      | ❌    |

¹ There is no public registration of internal profiles (HU-06): accounts are created when an invitation is accepted. `GET /api/auth/invitations/:code` checks a code and `POST /api/auth/accept-invitation` creates the account with the role of the invitation. Login (`POST /api/auth/login`) and the profile of the logged-in user (`GET /api/auth/me`) need no permission. `POST /api/auth/register` only exists for the course exam: it creates a user without a role, who only has the `guest` permissions.

² HU-06 controls access with invitations and active accounts, so deactivating a user (`isActive`) is preferred over deleting it.

³ Only the invitations they sent.

⁴ Only the administration invites teachers (HU-06).

⁵ Delegated permission: the administration gives `invitations:create` to the teacher role (role-permissions), and teachers can only invite students. The role of the invitation is set by who invites, the invited person does not choose it. Invitations expire after 7 days (set by the server) and can only be used once (`expiresAt`, `usedAt`). The code (`SLE-XXXXXXXX`) is shown only once to whoever invites, because no email is sent; the database only keeps its hash. Demo codes from the seeders: `SLE-00000003` (pending, student) and `SLE-00000004` (expired).

### Épica 5 (Celeste)
HU-07: Browse educational resources.

| Permission         | ADMIN | TEACHER | STUDENT | GUEST |
|--------------------|:-----:|:-------:|:-------:|:-----:|
| resources:read     | ✅    | ✅¹     | ✅¹     | ✅¹   |
| tags:read          | ✅    | ✅      | ✅      | ✅    |
| resource-tags:read | ✅    | ✅      | ✅      | ✅    |

¹ The library is public (HU-07): it can be filtered by type, topic and difficulty. Only `published` resources are listed; drafts are only visible to their author and to the administrator (HU-08). External links must use HTTPS and show their destination, and demo PDFs are clearly marked.

### Épica 5 (Alexia)
HU-08: Manage own resources.

| Permission           | ADMIN | TEACHER | STUDENT | GUEST |
|----------------------|:-----:|:-------:|:-------:|:-----:|
| resources:create     | ✅    | ✅¹     | ❌      | ❌    |
| resources:update     | ✅²   | ✅³     | ❌      | ❌    |
| resources:delete     | ✅²   | ✅³     | ❌      | ❌    |
| tags:create          | ✅⁴   | ❌      | ❌      | ❌    |
| tags:update          | ✅⁴   | ❌      | ❌      | ❌    |
| tags:delete          | ✅⁴   | ❌      | ❌      | ❌    |
| resource-tags:create | ✅    | ✅³     | ❌      | ❌    |
| resource-tags:delete | ✅    | ✅³     | ❌      | ❌    |

¹ Invited teachers create their resources as drafts and publish them; drafts and published resources have different validations (HU-08): a draft only needs a title, and to publish it needs the description, type, topic, difficulty and a URL that starts with `https://`. No real files are stored: the resource only keeps its URL.

² The administration can manage every resource without altering its authorship (`authorId`).

³ Only their own resources.

⁴ Not stated in HU-08; tags are a shared catalogue, so only the administrator maintains them.

### Épica 6 (Celeste)
HU-09: Take part in a controlled forum.

| Permission              | ADMIN | TEACHER | STUDENT | GUEST |
|-------------------------|:-----:|:-------:|:-------:|:-----:|
| forum-categories:read   | ✅    | ✅      | ✅      | ✅¹   |
| forum-categories:create | ✅    | ❌      | ❌      | ❌    |
| forum-categories:update | ✅    | ❌      | ❌      | ❌    |
| forum-categories:delete | ✅    | ❌      | ❌      | ❌    |
| questions:read          | ✅    | ✅      | ✅      | ✅¹   |
| questions:create        | ✅    | ✅      | ✅      | ❌    |
| questions:update        | ✅²   | ✅²     | ✅²     | ❌    |
| questions:delete        | ✅³   | ❌      | ❌      | ❌    |
| answers:read            | ✅    | ✅      | ✅      | ✅¹   |
| answers:create          | ✅    | ✅      | ✅      | ❌    |
| answers:update          | ✅²   | ✅²     | ✅²     | ❌    |
| answers:delete          | ✅³   | ❌      | ❌      | ❌    |
| moderations:read        | ✅    | ✅⁴     | ❌      | ❌    |
| moderations:create      | ✅    | ✅⁴     | ❌      | ❌    |
| moderations:update      | ✅⁵   | ❌      | ❌      | ❌    |
| moderations:delete      | ✅⁵   | ❌      | ❌      | ❌    |

¹ Public reading without an account (HU-09); hidden messages are not shown. User content is displayed as text, never as HTML.

² Only their own questions and answers (the author is taken from the token; the administrator can edit any of them). The author of a question marks the accepted answer as the solution.

³ Moderation hides messages instead of deleting them; deleting should be the exception.

⁴ Delegated permission: the administration gives `moderations:read` and `moderations:create` to the teacher role (role-permissions). Hiding or restoring a message requires a reason and keeps the original authorship; the moderator is taken from the token.

⁵ The moderation history should not be changed; only the administrator corrects mistakes.

### Épica 6 (Sebastián)
HU-10: Use educational simulators.

| Permission                  | ADMIN | TEACHER | STUDENT | GUEST |
|-----------------------------|:-----:|:-------:|:-------:|:-----:|
| simulations:read            | ✅    | ✅      | ✅      | ✅¹   |
| simulations:create          | ✅²   | ❌      | ❌      | ❌    |
| simulations:update          | ✅²   | ❌      | ❌      | ❌    |
| simulations:delete          | ✅²   | ❌      | ❌      | ❌    |
| simulation-articles:read    | ✅    | ✅      | ✅      | ✅¹   |
| simulation-articles:create  | ✅²   | ❌      | ❌      | ❌    |
| simulation-articles:delete  | ✅²   | ❌      | ❌      | ❌    |
| simulation-resources:read   | ✅    | ✅      | ✅      | ✅¹   |
| simulation-resources:create | ✅²   | ❌      | ❌      | ❌    |
| simulation-resources:delete | ✅²   | ❌      | ❌      | ❌    |

¹ The catalogue of simulations is public (HU-10), with their objectives, materials and related kits and resources. Falstad (CircuitJS1) and Wokwi are opened as external links when embedding them is not possible.

² Not stated in HU-10; the simulations are a shared catalogue, so only the administrator maintains them. The relations with kits and resources are join tables, so they have no update.

### Épica 7 (Alexia)
HU-11: Administration and publication of kits.

| Permission              | ADMIN | TEACHER | STUDENT | GUEST |
|-------------------------|:-----:|:-------:|:-------:|:-----:|
| article-reviews:read    | ✅    | ✅¹     | ✅²     | ❌    |
| article-reviews:create  | ✅    | ✅¹     | ❌      | ❌    |
| article-reviews:update  | ✅    | ✅³     | ❌      | ❌    |
| article-reviews:delete  | ✅    | ❌      | ❌      | ❌    |
| stock-movements:read    | ✅    | ✅      | ❌      | ❌    |
| stock-movements:create  | ✅    | ❌      | ❌      | ❌    |
| stock-movements:update  | ✅    | ❌      | ❌      | ❌    |
| stock-movements:delete  | ✅    | ❌      | ❌      | ❌    |
| audit-logs:read         | ✅    | ❌      | ❌      | ❌    |
| audit-logs:create       | ❌⁴   | ❌⁴     | ❌⁴     | ❌⁴   |
| audit-logs:update       | ❌⁵   | ❌      | ❌      | ❌    |
| audit-logs:delete       | ❌⁵   | ❌      | ❌      | ❌    |

¹ Teachers review the kits sent to review by authorized students: they approve them or return them with observations (HU-11). Only kits in `in_review` can be reviewed; approving publishes the kit and returning it (comments required) sets it to `returned`, in the same transaction. The reviewer is taken from the token.

² Only authorized students, and only the reviews of their own drafts, so they can read the observations.

³ Only their own reviews, and only their comments (the decision cannot be changed once the kit has been published or returned).

⁴ Entries are written by the system when permissions or publications change (HU-11), not through the CRUD: article status changes, role permissions and user roles (also when an invitation is accepted). The API only exposes `GET /api/audit-logs`.

⁵ The audit log must not be altered.

### Épica 7 (Alberto)
HU-12: Contact and project information.

This permission does not belong to a CRUD entity: the contact form does not store data in any table of the ERD.

| Permission   | ADMIN | TEACHER | STUDENT | GUEST |
|--------------|:-----:|:-------:|:-------:|:-----:|
| contact:send | ✅    | ✅      | ✅      | ✅¹   |

¹ Public form (HU-12). In demo mode no real email is sent: the endpoint only validates the data and returns a clear "simulated" message, because there is no mail integration or privacy policy yet.


## Built With

* [Git](https://git-scm.com) - Version control, with GitHub for pull requests.
* [Node](https://nodejs.org) - JavaScript runtime. It's advisable to install the LTS version.
* [PostgreSQL](https://www.postgresql.org/docs/) - Database server.
* [Bruno](https://docs.usebruno.com/) - API client used to document and test the endpoints.
* [Vite](https://vite.dev/) - The Build Tool for the Web.
* [React](https://react.dev/) - A JavaScript library for building user interfaces.
* [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework for rapid UI development.
* [Express](https://expressjs.com/) - Routing, middleware and backend APIs.
* [Sequelize v6](https://sequelize.org/docs/v6/) - Promise-based Node.js ORM for models and database queries.
* [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) - Installing dependencies from a lockfile.
* [Docker](https://docs.docker.com/) and [Docker Compose](https://docs.docker.com/compose/) - Containers for the production deployment.
* [Caddy](https://caddyserver.com/docs/) - Web server and reverse proxy with automatic HTTPS.
* [GitHub Actions](https://docs.github.com/actions) - Continuous integration.

## Acknowledgments

* The "Second Life Energy" project coordinator at IES La Guancha, whose specifications this project is based on.
* The [Bicycle Shop](https://github.com/tcrurav/TypeScript-Express-Sequelize-Associations_and_Queries-Example) example, used as the reference for the project structure and for this README.
