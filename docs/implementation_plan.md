# Azure Toolkit UI Implementation Plan

## Goal Description
The objective is to replace the existing `azure_tool_kit_local.ps1` command-line script with a stunning, modern Graphical User Interface (GUI), designed as a decoupled application ready for Kubernetes deployment.

## Proposed Architecture
The application will be divided into two separate, containerizable components:

### 1. Backend Service (Node.js + Express)
- **Role:** Secure API layer acting as a proxy between the UI and Azure/K8s environments.
- **Why Node.js?** Express handles API endpoints efficiently. Instead of spawning raw PowerShell processes, it natively imports `@kubernetes/client-node` and `@azure/identity` SDKs to perform cloud interactions, which is required for running inside a Linux Kubernetes container.
- **Database Access:** Uses pure PostgreSQL drivers and `knex` to read source-of-truth configuration (e.g., Tenant IDs, Cluster info) rather than hardcoded scripts.
- **Containerization:** Rebuilt Node.js container optimized stringently for K8s deployment.

### 2. Database Service (PostgreSQL + Liquibase)
- **Role:** Central Source of Truth for critical objects (Environments, AKS Clusters, Auth roles, Secrets).
- **Schema Management:** Liquibase is used to manage database migrations and enforce strict version control on the database schema.
- **Security:** Critical tokens are encrypted before resting in the database.

### 3. Frontend Application (Vite + React or Vanilla JS)
- **Role:** The stunning, user-facing Single Page Application (SPA).
- **Aesthetics:** Built with a premium, glassmorphism design system using Vanilla CSS. Includes modern typography, dark-mode themes, and dynamic micro-animations.
- **Integration:** Fetches dropdown options (Clusters/Envs) dynamically from the Backend/DB rather than hardcoded states.

## User Review Required
> [!IMPORTANT]
> **Tool Scaffolding:**
> I will create a new folder named `azure_tools` containing two sub-directories: `frontend` and `backend`. 
> 
> **Frontend Choice:**
> Since we want a robust, stunning web app, I plan to scaffold the frontend using **Vite** (with React or Vanilla JS, as preferred by you). Let me know if you are ready for me to create the folders and initialize the Vite and Express applications!

## Proposed Changes

### Backend Component
#### [NEW] `backend/server.js`
The Express server entry point exposing REST APIs.
#### [NEW] `backend/Dockerfile`
Instructions for building the backend Node container.

### Frontend Component
#### [NEW] `frontend/index.html`
The main application shell structure.
#### [NEW] `frontend/src/style.css`
A highly stylized stylesheet featuring premium visuals: dark themes, glowing hover effects, glassmorphic panels.
#### [NEW] `frontend/Dockerfile`
Instructions for building and serving the React/Vite app via Nginx.

## Verification Plan

### Local Testing
- We can bring up both services using a `docker-compose.yml` file or run them independently on different local ports (`npm run dev` for Vite, `node server.js` for Backend).
- Verify API connectivity between the decoupled frontend and backend.
