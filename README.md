# PromptScore Monorepo

This is the PromptScore project utilizing a pnpm monorepo structure.

## Structure
- `frontend/`: Next.js React application with Tailwind CSS and shadcn/ui.
- `backend/`: NestJS Node API server.
- `shared/db`: Shared Prisma database models, schemas, and migrations.
- `shared/api-zod`: Shared Zod validation schemas.
- `scripts/`: Development utility scripts.

## How to Start
1. Run `pnpm install` at the root directory to install all workspace dependencies.
2. Run `pnpm run dev` to start both the frontend and backend servers concurrently.

To run specific projects:
- Frontend: `pnpm --filter frontend dev`
- Backend: `pnpm --filter backend dev`
