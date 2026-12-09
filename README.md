# Order Management Take Home

A small Spring Boot API and React/TypeScript client for creating and browsing customer orders. The local demo uses H2; the cloud workflow is prepared but deployment remains opt-in.

## Status

| Area | Status |
| --- | --- |
| `POST /orders`, `GET /orders`, service/repository layers, H2 persistence | Implemented |
| Request validation and duplicate prevention with a database unique constraint | Implemented |
| Orders table, loading/error states, client-side search | Implemented |
| Frontend component tests | Tested: 7 Vitest tests passed |
| Frontend production build | Tested: `npm run build` passed |
| Backend Maven tests | Tested: `mvnw test` passed (1 Spring context smoke test) |
| GitHub Actions build/test pipeline and gated Azure staging/production jobs | Implemented in `.github/workflows/ci-cd.yml`; Azure deployment is opt-in |
| Key Vault, Redis, Application Insights integration | Proposed architecture only; not wired into this application |
| Azure App Service instance | Not provisioned: subscription has zero F1 instance quota |

## Local setup

Requirements: Java 17 or later, Node.js 22, and npm. H2 runs in-process; no external database or Azure account is needed.

1. Start the API:

   ```powershell
   cd product
   .\mvnw.cmd spring-boot:run
   ```

   It listens on `http://localhost:8083`. The file-backed H2 database is stored under `product/data/`. The H2 console is at `http://localhost:8083/h2-console` (JDBC URL `jdbc:h2:file:./data/ordersdb`, user `sa`, blank password). This console and its development credentials are for local demo use.

2. In another terminal, configure and start the client:

   ```powershell
   cd orders-frontend
   Copy-Item .env.example .env
   npm ci
   npm run dev
   ```

   Open the Vite URL, normally `http://localhost:5173`. `VITE_API_URL` points to the API base URL; the checked-in `.env.example` is a local, non-secret setting.

## API

### Create an order

`Idempotency-Key` is required (nonblank, maximum 100 characters). A successful creation returns `201 Created` and a `Location` header.

```powershell
curl.exe -i -X POST http://localhost:8083/orders `
  -H "Content-Type: application/json" `
  -H "Idempotency-Key: checkout-1001" `
  -d '{"customerId":101,"items":[{"productId":501,"quantity":2}]}'
```

Example response:

```json
{"orderId":1,"customerId":101,"Status":"CREATED"}
```

The same `(customerId, Idempotency-Key)` pair returns `409 Conflict`. Invalid/missing request fields return `400 Bad Request`.

### List orders

```powershell
curl.exe -i http://localhost:8083/orders
```

Returns `200 OK` with an array of order summaries. Health is available at `GET /actuator/health`.

## Duplicate prevention

The service first checks whether the customer and idempotency key already exist, for a clear early conflict response. The `orders` table also has a unique constraint on `(customer_id, idempotency_key)`. That database constraint is the concurrency-safe guarantee if two requests race past the service check; the persistence error is translated to `409 Conflict`. Keys are scoped by customer, so a key can be reused by a different customer. The current API rejects duplicate keys; it does not replay the original response body.

## Frontend tests and build

From `orders-frontend/`:

```sh
npm ci
npm run test:run
npm run build
```

Tests use Vitest, jsdom, and React Testing Library. The current component suite covers loading, successful rendering, API errors, filtering, empty search results, and avoiding refetches during local search.

## CI and Azure deployment design

`.github/workflows/ci-cd.yml` builds/tests the API and client on pushes and pull requests to `main`, and stores their build artifacts. Deployment jobs run only for `main` when the repository variable `ENABLE_AZURE_DEPLOYMENT` is the string `true`; setting it to `false` (or leaving it unset) disables both Azure deployment jobs while CI still runs. The staging job uses GitHub Actions OIDC through `azure/login`, deploys the API artifact to the App Service `staging` slot, and checks `/actuator/health`. The production job uses the protected GitHub `production` environment for manual approval, swaps staging into production, and checks production health.

OIDC federation and identity mapping are already configured. The workflow expects these GitHub Actions variables: `ENABLE_AZURE_DEPLOYMENT`, `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_WEBAPP_NAME`, and `AZURE_RESOURCE_GROUP`. Configure required reviewers on the GitHub `production` environment to enforce manual approval. No credential or secret value belongs in source control. The workflow has not been exercised against a live App Service.

**Quota blocker:** the Azure subscription currently has zero F1 App Service instance quota. No App Service has been created and no Azure resources were provisioned for this preparation. Keep `ENABLE_AZURE_DEPLOYMENT=false` until the target App Service and slots exist and the staging endpoint can be reached.

### Proposed cloud integrations (not implemented)

- **Azure Key Vault:** enable the App Service managed identity, grant it least-privilege secret read access (for example, Key Vault Secrets User), and configure the app to resolve secret references at runtime. The demo secret exists in Azure, but this code does not fetch it. Keep secret values out of GitHub variables and logs.
- **Redis cache-aside:** cache read-heavy order lookups with a bounded TTL; on a cache miss, read from the database and populate Redis. After a successful create, invalidate affected order/list keys (or update them after commit) so stale order lists are not served. Do not cache failed writes, and define a clear fallback when Redis is unavailable.
- **Application Insights:** add the Azure Monitor instrumentation to capture request traces, dependency timings, exceptions, and availability/health signals. Add alerts for elevated API failures and latency. No telemetry SDK or exporter is currently configured.

## Project layout

```text
product/              Spring Boot API, H2 configuration, Maven tests
orders-frontend/      React + TypeScript UI, Vitest tests
.github/workflows/    GitHub Actions CI and opt-in Azure deployment
```
