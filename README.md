# Kanzo API

REST API for [Kanzo](https://github.com/EnisZekiqi/Kanzo), a multi-tenant project management platform. It handles authentication, role-based access, workspaces, projects, tasks, notifications, and scheduled cleanup jobs.

## Features

- **Authentication:** Argon2 password hashing, email OTP verification, short-lived access tokens, and refresh sessions stored in the database
- **Authorization:** role-based access (Owner, Admin, Member) enforced in middleware, with workspace-level permissions
- **Multi-tenancy:** company workspaces, project memberships, and task assignments with membership checks on every operation
- **Data integrity:** multi-statement transactions and multi-table joins so company, project, and task data stay consistent
- **Validation:** Zod schemas on every request body and query
- **Notifications:** user-specific events, unread tracking, and persistent history [Socket.io for real-time delivery, if true]
- **Scheduled jobs (node-cron):**
  - delete expired OTP codes
  - permanently delete projects 7 days after a deletion request, along with their tasks
  - issue strikes to members who miss task deadlines
  - [add the other jobs: orphaned tasks, read-notification retention]

## Architecture

The code follows Route → Controller → Service → Repository:

| Layer      | Responsibility                                   |
| ---------- | ------------------------------------------------ |
| Route      | Maps endpoints to controllers, attaches middleware |
| Controller | Reads the request, calls a service, sends the response |
| Service    | Business logic and transactions                  |
| Repository | Database queries via Drizzle ORM                 |

```
src/
  routes/
  controllers/
  services/
  repositories/
  middleware/
  jobs/          # cron workers
  db/            # Drizzle schema and migrations
  [adjust to your real folders]
```

## Tech stack

Node.js · Express.js · TypeScript · PostgreSQL · Drizzle ORM · Argon2 · Zod · node-cron · [Socket.io] · [JWT library] · [email library, e.g. Nodemailer]

## Getting started

Requires Node.js [18+] and a PostgreSQL database.

```bash
git clone https://github.com/eniszekiqi/[KANZO-BACKEND-REPO].git
cd [KANZO-BACKEND-REPO]
npm install
cp .env.example .env     # then fill in the values
npx drizzle-kit [push | migrate]   # [use your real command]
npm run dev
```

## Main endpoints

<!-- A short table is enough. Example: -->

| Method | Endpoint              | Description            | Access  |
| ------ | --------------------- | ---------------------- | ------- |
| POST   | `/auth/register`      | [Create account + OTP] | Public  |
| POST   | `/auth/login`         | [Log in]               | Public  |
| POST   | `/auth/refresh`       | [Rotate refresh session] | Public |
| GET    | `/[projects]`         | [List projects]        | Member+ |

## Author

Enis Zekiqi · [Portfolio](https://eniszekiqidev.netlify.app/) · [GitHub](https://github.com/eniszekiqi) · enis_zekiqi@hotmail.com