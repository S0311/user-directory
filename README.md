# User Directory

A small full-stack directory app: React + TypeScript frontend, .NET 8 Web API, and SQLite persistence.

## Structure and development

- `web/` — Vite/React single-page app with **List** and **Add** pages, client-side validation, loading/error/empty states, and a success toast.
- `Controllers/`, `Models/`, `Services/`, `Data/` — CRUD API controllers with generic action results, validated request/response records, service layer, and EF Core SQLite context.
- City and State are required text fields and reject numeric digits; this is validated in both the React form and the API.
- SQLite is created automatically at `data/app.db` under the project root when the API starts; set `Database__Path` (or `Database:Path` in `appsettings.json`) to change its location. The database is runtime data, ignored by Git, and is not included in the repository.
- Swagger UI is available at `/swagger` in Development. API validation errors use Problem Details.
- Authentication is not enabled. The API and both pages are public; configure OAuth2/OIDC before exposing this sample publicly.
- `Dockerfile`, `web/Dockerfile`, and `docker-compose.yml` provide a local container setup with persistent database volume.
- `tests/UserDirectory.Tests/` contains xUnit integration tests for all `/api/users` CRUD endpoints and City/State validation.
- `web/src/test/` contains Vitest and Testing Library tests for the Add and List pages.

## Run locally

Open two terminals.

**Terminal 1 — API** (from the project root):

```powershell
cd C:\Genpact\Coding\UserDirectory
dotnet run --launch-profile http
```

**Terminal 2 — React frontend:**

```powershell
cd C:\Genpact\Coding\UserDirectory\web
npm.cmd ci
npm.cmd run dev
```

Run `npm.cmd ci` on first setup or after dependencies change. Open `http://localhost:5173`; the API listens at `http://localhost:5246` and Swagger is at `http://localhost:5246/swagger`.

## Run with Docker Compose

Start Docker Desktop, then run this from the project root:

```powershell
cd C:\Genpact\Coding\UserDirectory
docker compose up --build
```

Open the frontend at `http://localhost:8080`; API Swagger is at `http://localhost:8081/swagger`.

### How the containers work

- The root `Dockerfile` uses a .NET 8 SDK build stage to publish the API, then copies the output into the smaller ASP.NET 8 runtime image. The API listens on port `8080` inside its container.
- `web/Dockerfile` installs the locked npm dependencies and builds the React app with Node 22, then serves the static build with Nginx.
- Nginx serves the frontend on port `80` and forwards `/api` requests to the Compose `api` service on port `8080`. Compose exposes the frontend as `8080` and the API as `8081` on the host.
- Compose sets the database path to `/data/app.db` and mounts the named `user-data` volume at `/data`, so SQLite data survives container restarts.
- `/data/app.db` is the path inside the API container. Docker stores it in the `user-data` volume, not in the project folder or GitHub repository.

Stop the services with `Ctrl+C` or `docker compose down`; the volume and database remain.

Run tests:

1. Backend: `dotnet test tests/UserDirectory.Tests/UserDirectory.Tests.csproj`
2. Frontend: `cd web`, then `npm test`

## Technology disclosure

React, TypeScript, Vite, React Router, React Hook Form, ASP.NET Core 8, EF Core SQLite, Swashbuckle, and Docker Compose. AI coding assistance was used to scaffold and implement this assignment. No external authentication provider is configured.
