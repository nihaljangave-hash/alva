# Azure Tools Kubernetes-Native Implementation Plan

## 1. Goal Description
The objective is to replace the legacy local `azure_tool_kit_local.ps1` script with an enterprise-grade, Kubernetes-native web application. Since the application will run securely inside a Kubernetes cluster (Linux-based), the usage of host-executed PowerShell commands (`child_process.exec`) is obsolete. 

Instead, the application will:
1. Act as a **Common Source of Truth** using a centralized PostgreSQL database.
2. Use **Native API SDKs** (Azure JS SDK, Kubernetes Client SDK) to interact with clouds.
3. Be fully decoupled (React frontend, Node Express backend, Postgres DB), ready to be deployed as a set of Pods in AKS.

## 2. Core Architecture

### 2.1 Database Layer (PostgreSQL)
A central, remote PostgreSQL database (`appcentraldb`) acts as the single source of truth to remove hardcoded logic from the application code (such as Tenant IDs, Cluster Names, SVTAZ1/PRODAZ2 mappings, Key Vault URIs, and Allowed Users).

**How it is used in the Architecture:**
1. **Configuration Storage:** When the Frontend UI loads, it queries the Backend (`GET /api/config/environments`). The Backend uses the `pg` driver to execute a `SELECT` statement against the `Environments` and `Clusters` tables in the Postgres DB. It returns these rows to the UI to populate the dropdown menus dynamically.
2. **Dynamic Context Resolution:** When a user requests an action (e.g., "Get AKS Pods for SVTAZ1 CDAS"), the Backend queries Postgres to find the specific `tenantId`, `aksClusterName`, and `resourceGroup` for that selection. 
3. **Authentication Authorization:** Instead of hardcoded arrays in the script (`$allowedUsers = @(...)`), the Backend checks if the user's email exists in the `Users` table and is marked `isActive = true`.
4. **Encrypted Secrets Management:** The DB holds Azure Service Principal client secrets or access tokens in an encrypted column. Before calling the Azure SDK (`@kubernetes/client-node` or `@azure/identity`), the backend decodes this secret in memory to authenticate against the Microsoft Cloud.

- **Data Encrypted at Rest:** Critical objects will be encrypted in the database using a master configuration key (AES-256-GCM) provided to the Node.js backend via environment variables.
- **Connection Details:** The Node.js application is configured to connect to your existing local Postgres instance (`localhost:5432`) using the `app_central_pgsa` user credentials.
The backend acts as a secure proxy between the user interface and the Azure/K8s environments.
- **No PowerShell:** We drop the `az cli` and `kubectl` CLIs. 
- **Kubernetes SDK (`@kubernetes/client-node`):** Used to perform AKS actions (list pods, get logs, exec into containers).
- **Azure SDK (`@azure/arm-resources`, `@azure/keyvault-secrets`):** Used to list resources or fetch secrets natively.
- **Authentication:** Validates the user (via standard OAuth/OIDC like Azure AD, or a simulated login for now) against the PostgreSQL `Users` table.

### 2.3 Frontend Layer (React / Vite)
- The high-fidelity, glassmorphism UI previously scaffolded remains the visual shell.
- Instead of using hardcoded dropdowns, the UI will make a `GET /api/config/environments` call on load to populate the available dropdowns strictly from the database Source-of-Truth.

## 3. Database Schema Management (Liquibase)
Instead of relying on an ORM's auto-migration (like Prisma), the schema will be strictly managed and version-controlled using **Liquibase**.
- Liquibase `changelog` files (SQL/YAML) will define the tables, relationships, and seed data.
- The Node.js backend will use a standard query builder (like `knex`) or raw `pg` queries to interact with the database structure provisioned by Liquibase.

**Entity Concepts:**
- `Environment`: SVTAZ1, PRODAZ2, FSP TEST, etc.
- `Cluster`: Maps to environments, containing AKS cluster names and Resource Groups.
- `KeyVault`: Maps to environments, holds KV URIs.
- `User`/`Role`: Authorized users (`qamr-accounts`, `phi` emails) replacing the hardcoded script whitelist.

## 4. Proposed Changes to Current Repository

### `backend/`
- Add PostgreSQL drivers (`pg`, `knex` for query building).
- Add `@kubernetes/client-node` and `@azure/identity` to `package.json`.
- Refactor `server.js` endpoints to query the DB for context and execute via SDKs.
- Create encryption/decryption utility classes for securing token inserts.

### `database/` (New Folder)
- Create a Liquibase structure with a `db.changelog-master.yaml` and specific schema SQL files (e.g., creating tables mapped to the design above).

### `frontend/`
- Update `App.jsx` `useEffect` to dynamically load environment lists from the backend.

### Orchestration
- Update `docker-compose.yml` to include a `postgres` container and a `liquibase` init-container that runs migrations on startup, before the backend starts.

## 5. Verification Plan
- **Local:** Spin up the Docker Compose stack (UI + Backend + Postgres). Seed the database with a mock Environment (`SVTAZ1`) and Authorized User list.
- **SDK Execution:** Attempt to fetch AKS pods using a Service Principal mapped in the database via the native K8s SDK.
