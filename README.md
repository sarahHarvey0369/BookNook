# BookNook

A full-stack personal library management application.

## Technology Stack

- Angular / TypeScript
- C# / ASP.NET Core Web API
- PostgreSQL
- Docker / Docker Compose
- WSL2 / Ubuntu

## Architecture

Microservices-based application with an Angular client,
ASP.NET Core API gateway, and independently managed services.

## Development Environment

Windows + WSL2 Ubuntu + Docker Desktop.

### Starting the Database

BookNook uses PostgreSQL 18 as its primary database, running in a Docker container managed by Docker Compose.

**Prerequisites:**
- Docker Desktop or Docker Engine installed and running.
- Docker Compose available.
- `POSTGRES_PASSWORD` configured in `infrastructure/docker/.env`.

From the repository root, start the database container:

```bash
docker compose -f infrastructure/docker/docker-compose.yml --env-file infrastructure/docker/.env up -d
```

The `-d` flag runs the container in the background, allowing you to continue using your terminal.

**Useful commands:**

Check the database container status:

```bash
docker compose -f infrastructure/docker/docker-compose.yml ps
```

View database logs:

```bash
docker compose -f infrastructure/docker/docker-compose.yml logs -f
```

Stop the database container:

```bash
docker compose -f infrastructure/docker/docker-compose.yml down
```

The database should be running before starting the backend services.

### Starting Backend Services

BookNook includes two convenient ways to start all four backend microservices simultaneously, with each service running in its own terminal for easier log monitoring and troubleshooting.

**Prerequisites:**
- .NET 10 SDK installed.
- WSL with Ubuntu configured (Windows Terminal option).
- PostgreSQL Docker container running.
- Each backend service configured with its own `.env` file.

#### Option 1: Windows Terminal

From the repository root, make the startup script executable (first time only):

```bash
chmod +x start-backend.sh
```

Start all backend services:

```bash
./start-backend.sh
```

This opens a single Windows Terminal window with a dedicated tab for each backend service. The `run-backend-service.sh` helper script handles loading environment configuration and starting each service.

#### Option 2: VS Code

Run the backend services using the configured VS Code tasks:

1. Open the Command Palette (`Ctrl + Shift + P`).
2. Select **Tasks: Run Task**.
3. Choose **Start Backend Services**.

VS Code launches each service in its own dedicated integrated terminal.

#### Backend Services

| Service | Port |
|---|---:|
| IdentityService | 5080 |
| CatalogService | 5252 |
| LibraryService | 5165 |
| ReadingStatisticsService | 5180 |

Both startup methods automatically load each service's `.env` configuration and run the services concurrently. Each service's output is isolated in its own terminal, making it easier to monitor logs, troubleshoot errors, and restart individual services.
