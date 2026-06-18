# my-habits

`my-habits` is a lightweight, self-hosted web application designed for a single user to track daily habits and routines, visualize consistency, and analyze personal performance streaks. Built with SvelteKit and SQLite, it prioritizes speed, simplicity, and easy deployment on home servers like Unraid NAS.

---

## 🚀 Quick Start

This section provides the fastest way to get `my-habits` up and running.

### Local Development (without Docker)

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/lihuang1047/my-habits.git
    cd my-habits
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Set up the database**:
    *   Initialize the SQLite database schema. See [Phase 1: Database Layer](./docs/implementation-roadmap.md#phase-1-database-layer) in the implementation roadmap for detailed instructions.
4.  **Run the development server**:
    ```bash
    npm run dev
    ```
    The application will be accessible at `http://localhost:5173` (or another port as indicated in the console).

### Docker Development (local testing with Docker Compose)

1.  **Build the Docker image locally**:
    ```bash
    docker build -t my-habits .
    ```
2.  **Run with Docker Compose**:
    ```bash
    docker-compose up
    ```
    The application will be accessible at `http://localhost:3000`.

---

## 📦 Unraid Deployment

For detailed instructions on deploying `my-habits` to your Unraid NAS, including volume mappings, port configurations, and environment variables (especially for timezone settings), please refer to the dedicated Unraid deployment guide:

*   [**Unraid Deployment Guide**](./docs/unraid-deployment.md)

---

## 🗺️ Repository Map

This project follows a clear structure to keep development organized and maintainable:

*   **`/docs`**: Contains all high-level project documentation, including product requirements, database schema, and deployment guides.
    *   [`PRD.md`](./docs/PRD.md): Product Requirements Document.
    *   [`db-schema.md`](./docs/db-schema.md): Detailed SQLite database schema.
    *   [`unraid-deployment.md`](./docs/unraid-deployment.md): Instructions for deploying on Unraid.
    *   [`api-spec.md`](./docs/api-spec.md): Complete API route specifications.
    *   [`component-architecture.md`](./docs/component-architecture.md): SvelteKit component structure and data flow patterns.
    *   [`implementation-roadmap.md`](./docs/implementation-roadmap.md): Phased implementation plan.
*   **`/src`**: The core SvelteKit application source code, including both frontend components and server-side logic (routes and API endpoints).
    *   `/src/lib`: Shared Svelte components and server-side utilities (e.g., database client, streak calculation logic).
    *   `/src/routes`: Svelte pages and server-side functions (API routes, form actions).
*   **`/static`**: Static assets like favicons and icons.
*   **`Dockerfile`**: Defines the Docker image build process for production.
*   **`docker-compose.yml`**: Configuration for running the application in a Dockerized development environment.
*   **`package.json`**: Lists project dependencies and defines npm scripts.
*   **`tailwind.config.js`**: Tailwind CSS configuration for styling.

---

## ✨ Features

Based on the [Product Requirements Document](./docs/PRD.md), `my-habits` will include:

*   **Habit Management**: Create, edit, tag, and archive habits with configurable active days.
*   **Daily Checklist**: A simple interface to mark habits as complete for the current or past days.
*   **Historical Logging**: Ability to back-fill past completions via an interactive calendar/heatmap.
*   **Visual Heatmaps**: GitHub-style contribution graphs for each habit, showing consistency over a year.
*   **Streak & Analytics**: Displays total completions, current streak, longest streak, and completion rates.
*   **Responsive Design**: Optimized for both mobile and desktop screens.
*   **Self-hosted**: Designed for easy deployment on personal servers (e.g., Unraid NAS) via Docker.

---

## 🛠️ Technologies Used

*   **Framework**: [SvelteKit](https://kit.svelte.dev/)
*   **Database**: [SQLite](https://www.sqlite.org/index.html)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Containerization**: [Docker](https://www.docker.com/)

---

## 🤝 Contributing

(Details on how to contribute will be added here if this project becomes open to contributions.)

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).
