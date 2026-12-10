<div align="center">

# 📅 TypeScheduler backend

<img src=".github/assets/images/TypeSchedulerLogo.png" alt="Type Scheduler UI Logo" width="200" />

**A powerful task management for Typescript coded tasks. Built with Bun, Elysia, and Prisma. Built for developers first**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.0+-ff69b4)](https://bun.sh/)
[![Elysia](https://img.shields.io/badge/Elysia-Fast-white)](https://elysiajs.com/)

[Documentation](https://scheduler-docs-xi.vercel.app/) • [Docker Image](https://github.com/moda20/scheduler_backend/pkgs/container/scheduler_backend) • [Issues](https://github.com/moda20/scheduler_backend/issues)

</div>

---

## 📖 About

**TypeScheduler backend** is a robust task management and authentication server that provides:

- ✅ **Task Scheduling**: CRON-based job scheduling with flexible configuration, one-shot runs, and batched queue execution
- 🔐 **Authentication**: JWT access and refresh cookies plus per-user API keys
- 📊 **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- 📝 **Logging**: Comprehensive logging with Grafana Loki integration
- 🔔 **Notifications**: Built-in notification services (Gotify, Ntfy, Slack) with per-job and global event handlers
- 🤖 **MCP Server**: Job control and logs exposed to AI agents over the Model Context Protocol
- 🌐 **Proxy Management**: HTTP proxy pool with per-job injection strategies and scheduled proxy testing
- 💾 **Database Backups**: On-demand MySQL dumps of both databases, downloadable via API
- 🖥️ **Admin UI**: IP-restricted configuration editor, served even when the server fails to boot
- 🧩 **Plugin System**: Notification service plugins loaded from user files (beta status)

> 💡 **Note**: This repository focuses on the backend component only. For the full project documentation and starter examples, visit our [Wiki](https://scheduler-docs-xi.vercel.app/).

---

## 🚀 Quick Start

### Docker Installation (Recommended)

The recommended way to run TypeScheduler backend is via Docker. Create a `docker-compose.yml`:

```yaml
services:
  scheduler_backend:
    image: ghcr.io/moda20/type_scheduler_backend:latest
    #image: ghcr.io/moda20/scheduler_backend:dev # dev for latest development, but unstable
    container_name: type_scheduler_backend
    restart: always
    env_file:
      - .env
    volumes:
      - ./jobs:/usr/src/app/src/jobs:ro # Your job scripts
      - ./logs:/usr/src/app/src/logs/ # Application logs
      - ./outputs:/usr/src/app/src/outputs/ # Output files from jobs
      - ./plugins:/usr/src/app/src/external/userPlugins # Custom plugins
    ports:
      - "8080:8080"
```

**Volume Mappings**:

| Volume      | Description                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `./jobs`    | Directory containing your job scripts (point to your project root or where `package.json` is located) |
| `./logs`    | Stores application logs (split into general and job-specific logs if enabled)                         |
| `./outputs` | Output files from jobs when export functions are used                                                 |
| `./plugins` | Custom user plugins for extending functionality                                                       |

Run the container:

```bash
docker-compose up -d
```

The API will be available at `http://localhost:8080`, and Swagger documentation at `http://localhost:8080/api-docs`.

---

## 📚 Documentation

- 📖 [Full Documentation](https://scheduler-docs-xi.vercel.app/)
- 🚀 [Getting Started Guide](https://scheduler-docs-xi.vercel.app/)
- 💻 [API Reference](http://localhost:8080/api-docs) (after running)

---

## ⚙️ Configuration

Configuration is managed through a `.env` file. Copy `.env.example` and customize the variables:

### Essential Variables

| Variable                | Description                                    | Default           | Required    |
| ----------------------- | ---------------------------------------------- | ----------------- | ----------- |
| `NODE_ENV`              | Environment mode (development/production/test) | `development`     | No          |
| `MASTER_ENCRYPTION_KEY` | Base64-encoded encryption key                  | -                 | **Yes**     |
| `PORT`                  | Server port                                    | `8080`            | No          |
| `IP`                    | Server IP to bind to                           | `0.0.0.0`         | No          |
| `JWT_ACCESS_SECRET`     | Signing secret for access tokens               | Insecure fallback | Recommended |
| `JWT_REFRESH_SECRET`    | Signing secret for refresh tokens              | Insecure fallback | Recommended |

Generate the JWT secrets with `openssl rand -base64 32`.

### Database Configuration

| Variable                       | Description                                                    | Default     |
| ------------------------------ | -------------------------------------------------------------- | ----------- |
| `DB_HOST`                      | Scheduler database host                                        | `127.0.0.1` |
| `DB_PORT`                      | Scheduler database port                                        | `3306`      |
| `DB_USERNAME`                  | Scheduler database username                                    | `root`      |
| `DB_PASSWORD`                  | Scheduler database password                                    | `root`      |
| `SCHEDULER_DB_NAME`            | Scheduler database name                                        | `scheduler` |
| `BASE_DB_HOST`                 | Auth database host                                             | `127.0.0.1` |
| `BASE_DB_NAME`                 | Auth database name                                             | `scheduler` |
| `BASE_DB_USERNAME`             | Auth database username                                         | `root`      |
| `BASE_DB_PASSWORD`             | Auth database password                                         | `root`      |
| `BASE_DB_PORT`                 | Auth database port                                             | `3306`      |
| `BASE_DB_PASSWORD_SALT_ROUNDS` | Password hash salt rounds                                      | `12`        |
| `DATABASE_URL`                 | Scheduler DB URL, read by the Prisma CLI (`migrate`, `studio`) | -           |
| `BASE_DATABASE_URL`            | Auth DB URL, read by the Prisma CLI (`migrate`, `studio`)      | -           |

The server builds its own connections from the `DB_*` and `BASE_DB_*` variables, so `DATABASE_URL` and `BASE_DATABASE_URL` are only needed when you run Prisma commands yourself.

### Logging & Monitoring

| Variable                        | Description                                                    | Default |
| ------------------------------- | -------------------------------------------------------------- | ------- |
| `GRAFANA_LOKI_URL`              | Grafana Loki server URL                                        | -       |
| `GRAFANA_LOKI_USERNAME`         | Grafana Loki username                                          | -       |
| `GRAFANA_LOKI_PASSWORD`         | Grafana Loki password                                          | -       |
| `LOG_TO_CONSOLE`                | Enable console logging                                         | `true`  |
| `LOG_SYSTEM_EVENTS`             | Log all system events, useful for debugging                    | `true`  |
| `EXPORT_JOB_LOGS_TO_FILES`      | Export job logs to files                                       | `false` |
| `LOG_FILES_MAX_FILES_RETENTION` | Max retention period for all log files (e.g., "7d", "30d", 10) | `7d`    |

### Notification Services

| Variable                       | Description                                                                                     | Default             |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------- |
| `GOTIFY_URL`                   | Gotify server URL (disables Gotify if not set)                                                  | -                   |
| `GOTIFY_TOKEN`                 | Gotify server token                                                                             | `token`             |
| `GOTIFY_APP_TOKEN`             | Gotify app token (regular notifications)                                                        | -                   |
| `GOTIFY_ERROR_APP_TOKEN`       | Gotify app token (error notifications)                                                          | -                   |
| `NTFY_URL`                     | Ntfy base URL (disables Ntfy if not set)                                                        | -                   |
| `NTFY_TOKEN`                   | Ntfy access token                                                                               | `token`             |
| `NTFY_TOPIC`                   | Ntfy main topic                                                                                 | `scheduler_backend` |
| `SLACK_WEBHOOK_URL`            | Slack webhook URL (disables Slack if not set)                                                   | -                   |
| `SLACK_PROXY_URL`              | Proxy URL in front of Slack                                                                     | -                   |
| `SLACK_PROXY_USERNAME`         | Proxy username                                                                                  | -                   |
| `SLACK_PROXY_PASSWORD`         | Proxy password                                                                                  | -                   |
| `DEFAULT_NOTIFICATION_SERVICE` | Set to "gotify", "ntfy" or "slack" to switch the default service (requires a container restart) | `gotify`            |

### Job Configuration

| Variable                    | Description                                                      | Default    |
| --------------------------- |------------------------------------------------------------------| ---------- |
| `JOBS_SUB_DIRECTORY`        | Target directory for job files                                   | -          |
| `JOBS_FILES_EXTENSIONS`     | File extensions to search for jobs                               | `ts,js`    |
| `SEED_SYSTEM_JOBS`          | Seed the system jobs into the database (refreshes on every boot) | `true`     |
| `EXPORT_OUTPUT_FILE`        | Enable output file export                                        | `false`    |
| `EXPORT_CACHE_FILE`         | Enable cache file export                                         | `false`    |
| `CACHE_FILES_ROOT_PATH`     | Cache files directory name                                       | `caches`   |
| `OUTPUT_FILES_ROOT_PATH`    | Exported files directory name                                    | `exported` |
| `DB_BACKUP_FILES_ROOT_PATH` | Database backup files directory name                             | `db`       |

### API Configuration

| Variable                | Description                  | Default             |
| ----------------------- | ---------------------------- | ------------------- |
| `ENABLE_SWAGGER_SERVER` | Enable Swagger documentation | `true`              |
| `APP_NAME`              | Application name             | `scheduler_backend` |

### MCP Server

| Variable             | Description                                                      | Default        |
| -------------------- | ---------------------------------------------------------------- | -------------- |
| `MCP_SERVER_NAME`    | Name the MCP server advertises to connecting AI agents           | `SchedulerMCP` |
| `MCP_SERVER_VERSION` | Version string the MCP server advertises to connecting AI agents | `0.0.1`        |

### Admin UI

| Variable          | Description                                                                                                                                   | Default     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `ADMIN_ERROR_UI`  | Serve the admin UI even when the server fails to boot, useful to debug database access                                                        | `false`     |
| `ADMIN_ALLOW_IPS` | Comma separated list of IPs allowed to access the admin UI (add the docker gateway for curl access, or the actual container IP for UI access) | `127.0.0.1` |

### Proxies

| Variable            | Description                                                            | Default |
| ------------------- | ---------------------------------------------------------------------- | ------- |
| `PROXY_TESTING_URL` | URL the proxy testing system job fetches through each proxy to test it | -       |

---

## 💻 Development

### Tech Stack

- **Runtime**: [Bun](https://bun.sh/) - Fast JavaScript runtime
- **Framework**: [Elysia](https://elysiajs.com/) - Fast and type-safe web framework
- **ORM**: [Prisma](https://www.prisma.io/) - Modern database toolkit
- **Logging**: [Pino](https://github.com/pinojs/pino) - High-performance logger
- **Scheduling**: [Scheduler Manager](https://github.com/moda20/node-schedule-manager) - CRON-based job scheduling

### Local Development Setup

1. **Prerequisites**

   ```bash
   # Install Bun (if not already installed)
   curl -fsSL https://bun.sh/install | bash
   ```

2. **Clone the repository**

   ```bash
   git clone https://github.com/moda20/scheduler_backend.git
   cd scheduler_backend
   ```

3. **Install dependencies**

   ```bash
   bun install
   ```

4. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run in development mode**

   ```bash
   bun dev
   ```

6. **Build for production**
   ```bash
   bun build
   ```

The development server will start on `http://localhost:8080` with Swagger documentation at `/api-docs`.

### Running Tests

```bash
bun test
```

### Database Migrations

```bash
# Generate migration
bun run prisma migrate dev

# Apply migrations
bun run prisma migrate deploy

# Open Prisma Studio
bun run prisma studio
```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Guidelines

- 🐛 **Bug Reports**: Submit detailed bug reports with reproduction steps
- 💡 **Feature Requests**: Propose new features with clear use cases
- 🔧 **Pull Requests**: Make sure to:
  - Follow the existing code style
  - Add tests for new functionality
  - Update documentation as needed
  - Ensure all tests pass before submitting

### Steps to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

> ⚠️ Please take the time to debug your issues and test your changes. Adding runnable tests is much appreciated!

---

## 📋 Full Features

| Feature                | Description                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| **CRON Scheduling**    | Schedule tasks with flexible CRON expressions                                                    |
| **Job Management**     | Create, update, delete, and monitor jobs                                                         |
| **One-shot Execution** | Run jobs immediately, with extra parameters, outside the schedule                                |
| **Batch Queue**        | Run job batches with configurable batch size, delay, and order                                   |
| **Job Import/Export**  | Export and import job definitions as JSON                                                        |
| **Job Metrics**        | Run counts, average durations, singular runs, and event timelines                                |
| **Authentication**     | JWT access and refresh cookies, with API keys for programmatic use                               |
| **API Keys**           | Per-user tokens with usage tracking, accepted on all `/api/**` routes                            |
| **Notifications**      | Multi-service notification support (Gotify, Ntfy, Slack)                                         |
| **Event Handlers**     | Per-job and global notification rules triggered by message regex or job duration                 |
| **Logging**            | Centralized logging with Loki integration                                                        |
| **Log File Browsing**  | List, read, and download job and system log files with retention metadata                        |
| **API Documentation**  | Auto-generated Swagger documentation                                                             |
| **Plugin System**      | Notification service plugins loaded from user files (beta)                                       |
| **File Management**    | Export job outputs and cache files                                                               |
| **Proxy Management**   | Proxy CRUD, per-job injection strategies, and a testing job (seeded stopped, start it to enable) |
| **Database Backups**   | On-demand MySQL dumps of both databases, downloadable via API                                    |
| **Admin UI**           | IP-restricted config editor, available even after a failed boot                                  |
| **MCP Server**         | Job filtering, run history, logs, and job actions exposed to AI agents                           |
| **WebSocket Support**  | Real-time job status updates and event log streaming                                             |
| **Runtime Config**     | DB-backed, encrypted configuration with per-user change audit                                    |

---

## 🔒 License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**.

```
Copyright (c) 2026 Moda20

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published
by the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
```

**Important**: This license requires that if you run a modified version of this software on a server and provide services to users, you must make the source code of your modifications available to those users.

For the full text of the license, see [LICENSE](LICENSE).

---

## 📞 Support

- 📖 [Documentation](https://scheduler-docs-xi.vercel.app/)
- 🐛 [Issue Tracker](https://github.com/moda20/scheduler_backend/issues)
- 💬 [Discussions](https://github.com/moda20/scheduler_backend/discussions)

---

## 🙏 Acknowledgments

Built with:

- [Bun](https://bun.sh/) - The all-in-one JavaScript runtime
- [Elysia](https://elysiajs.com/) - Ergonomic framework for Huma
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Pino](https://github.com/pinojs/pino) - Extremely fast Node.js logger

---

<div align="center">

**Made with ❤️ by [Moda20](https://github.com/moda20)**

</div>
