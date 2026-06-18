# Unraid Deployment Guide: my-habits

This document provides comprehensive instructions for deploying the `my-habits` SvelteKit application as a Docker container on an Unraid OS server. It covers container configuration, persistent storage, and environmental variables crucial for proper operation.

---

## 1. Docker Image

The application will be packaged into a single, lightweight Docker image. This image will contain both the compiled SvelteKit frontend and the Node.js server-side rendering (SSR) backend.

*   **Image Name (Proposed)**: `yourusername/my-habits:latest` (or specific version tags for release management).
*   **Build Process**: A multi-stage Dockerfile will be used to create a small production image, typically based on Alpine Linux for minimal footprint.

---

## 2. Unraid Container Configuration

When setting up the Docker container on Unraid, you will configure the following parameters:

### 2.1. Basic Settings

*   **Name**: `my-habits` (or a descriptive name of your choice).
*   **Repository**: `yourusername/my-habits` (or the name of your private/public Docker registry image).
*   **Tag**: `latest` (or the specific version tag you wish to deploy).
*   **WebUI**: `http://[IP]:[PORT]` (Unraid will automatically fill in the IP; replace `[PORT]` with the host port you map).

### 2.2. Path / Volume Mappings

This is critical for data persistence and configuration.

| Container Path | Host Path (Example)              | Mode  | Description                                        |
| :------------- | :------------------------------- | :---- | :------------------------------------------------- |
| `/data`        | `/mnt/user/appdata/my-habits`    | `rw`  | **Mandatory**: Stores the SQLite database (`db.sqlite`). This must be mapped to a share/path on your Unraid server that you regularly back up. |

*   **Important**: Ensure the `Host Path` for `/data` points to a location within your Unraid array (e.g., within an `appdata` share) that is configured for persistence and included in your Unraid backup strategy.

### 2.3. Port Mappings

This exposes the application to your network.

| Container Port | Host Port (Example) | Protocol | Description                                        |
| :------------- | :------------------ | :------- | :------------------------------------------------- |
| `3000`         | `80` (or `8080`, `8000`) | `tcp`    | **Mandatory**: The internal port the SvelteKit application listens on. Map this to a free port on your Unraid host that you want to access the app from (e.g., `80` for default HTTP). |

### 2.4. Environment Variables

These configure the application's runtime behavior.

| Key | Value (Example)                 | Description                                        |
| :-- | :------------------------------ | :------------------------------------------------- |
| `TZ`| `America/Los_Angeles` (or your timezone) | **Mandatory**: Sets the timezone for the container. This is crucial for correct date calculations, daily checklists, and heatmap generation to match your local time. Use standard [IANA Time Zone Database names](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). |
| `PORT`| `3000` (optional, default)      | The internal port the application listens on. Only change if you modify the application's internal server port. |

---

## 3. Post-Deployment & Maintenance

### 3.1. Accessing the Application
Once the container is running, access the `my-habits` application by navigating your web browser to `http://[Your.Unraid.IP.Address]:[Host Port You Mapped]`. For example, if your Unraid IP is `192.168.1.100` and you mapped container port `3000` to host port `80`, you would visit `http://192.168.1.100`.

### 3.2. Backups
Regularly back up the `Host Path` mapped to `/data` (`/mnt/user/appdata/my-habits` in the example). This file (`db.sqlite`) contains all your habit data. Unraid's built-in `appdata` backup features are highly recommended for this.

### 3.3. Updates
To update the application, simply pull the latest Docker image (e.g., `yourusername/my-habits:latest`) and restart the container on Unraid. Your data will persist as long as the `/data` volume mapping remains intact.

---

### Links to related documentation:
*   [Product Requirements Document (PRD)](./PRD.md)
*   [Database Schema Design](./db-schema.md)
