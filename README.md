# User Directory

A small full-stack directory app: React + TypeScript frontend, .NET 8 Web API, and SQLite persistence.

## Structure and development

- `web/` — Vite/React single-page app with **List** and **Add** pages, client-side validation, loading/error/empty states, and a success toast.
- `Controllers/`, `Models/`, `Services/`, `Data/` — CRUD API controllers with generic action results, validated request/response records, service layer, and EF Core SQLite context.
- SQLite is created automatically at `data/app.db`; set `Database__Path` (or `Database:Path` in `appsettings.json`) to change its location.
- Swagger UI is available at `/swagger` in Development. API validation errors use Problem Details.
- Authentication is not enabled. The API and both pages are public; configure OAuth2/OIDC before exposing this sample publicly.
- `Dockerfile`, `web/Dockerfile`, and `docker-compose.yml` provide a local container setup with persistent database volume.

Run locally:

1. Start the API: `dotnet run --launch-profile http` (from this directory).
2. Start the frontend: `cd web`, `npm install`, then `npm run dev`.
3. Open `http://localhost:5173`. The API listens at `http://localhost:5246`.

Or, with Docker installed, run `docker compose up --build` and open `http://localhost:8080` (Swagger: `http://localhost:8081/swagger`). The database is stored in the `user-data` volume.

## Technology disclosure

React, TypeScript, Vite, React Router, React Hook Form, ASP.NET Core 8, EF Core SQLite, Swashbuckle, and Docker Compose. AI coding assistance was used to scaffold and implement this assignment. No external authentication provider is configured.
