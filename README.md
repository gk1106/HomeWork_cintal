Order Management Application
This project is a simple full-stack order management application. I used Spring Boot for the REST API, React with TypeScript for the frontend, and H2 for local database storage. I also prepared a GitHub Actions pipeline and an Azure deployment approach.
1. Technology Stack
- Backend: Java, Spring Boot, Spring Data JPA, Maven
- Frontend: React, TypeScript, Vite
- Database: H2
- Testing: JUnit, Vitest and React Testing Library
- CI/CD: GitHub Actions
- Cloud: Azure App Service, Key Vault, Azure Managed Redis and Application Insights
2. How to Run the Project
Backend
cd backend
mvn spring-boot:run
The API runs at http://localhost:8083.
Frontend
cd frontend
npm install
Create a .env file in the frontend folder:
VITE_API_URL=http://localhost:8083
npm run dev
Open http://localhost:5173.
3. Exercise 1 - Spring Boot REST API
I separated the application into controller, service and repository layers. The controller handles HTTP requests, the service handles business logic, and the repository handles database operations.
Create an order
POST /orders

Headers:
Content-Type: application/json
Idempotency-Key: ORDER-001
Request body:
{
  "customerId": 101,
  "items": [
    { "productId": 501, "quantity": 2 },
    { "productId": 502, "quantity": 3 }
  ]
}
Example response:
{
  "orderId": 1,
  "customerId": 101,
  "status": "CREATED"
}
<img width="1502" height="989" alt="Screenshot 2026-12-09 084052" src="https://github.com/user-attachments/assets/1ea3f931-62d8-4647-91ff-048e633e8643" />

Validation and duplicate prevention
I validate the customer ID, order items, product IDs and quantities before saving an order. To prevent duplicate orders, I use an idempotency key along with the customer ID. A database unique constraint provides additional protection when concurrent requests arrive with the same key.
Status code	Meaning
201 Created	Order created successfully
400 Bad Request	Invalid request or missing required input
409 Conflict	Duplicate order request
200 OK	Orders retrieved successfully


Retrieve orders
GET /orders returns the list of orders for the frontend.

I chose H2 because it is easy to configure and suitable for local development. For production, I would use a persistent database such as Azure Database for PostgreSQL. The current in-memory H2 database does not retain data after application shutdown.
4. Exercise 2 - React and TypeScript
The frontend calls GET /orders and displays the order ID, customer ID and status in a table.
- useEffect loads the orders when the page opens.
- useState manages orders, loading, errors and search input.
- useMemo filters the existing orders by order ID, customer ID or status without making another API call.
- TypeScript defines the order model and component props.
- Loading, error and empty-result messages are displayed when appropriate.
- AbortController cancels pending requests when the component unmounts.

<img width="1919" height="990" alt="Screenshot 2026-12-09 084038" src="https://github.com/user-attachments/assets/0b8f97f5-d8ca-47e8-9c7b-4b082658867b" />

Testing
The frontend tests cover loading, successful responses, API errors, search filtering, empty results and clearing the search.
cd frontend
npm run test:run
npm run build
To run backend tests:
cd backend
mvn clean verify
5. Exercise 3 - Azure Delivery and CI/CD
Step 1: GitHub Actions
The workflow is defined in .github/workflows/ci-cd.yml.
1. Trigger the pipeline on pushes and pull requests to the main branch.
2. Build and test the Spring Boot and React applications in parallel.
3. Upload the JAR and frontend build artifacts.
4. Authenticate with Azure using OIDC, without storing a client password.
5. Deploy the backend JAR to an App Service staging slot.
6. Check /actuator/health before production deployment.
7. Require manual approval through GitHub environment protection rules.
8. Swap the staging slot into production and check application health again.
The workflow builds the frontend but deploys only the backend. The frontend can be hosted separately in a production setup. Deployment slots require a supported App Service plan, and manual approval requires supported GitHub environment protection settings.
Step 2: Azure Key Vault
I created a Key Vault and a demo secret. My approach is to enable managed identity on App Service, grant it the Key Vault Secrets User role, and configure Key Vault references in App Service environment variables. This avoids hardcoding credentials in source code or GitHub.

Example reference:
@Microsoft.KeyVault(SecretUri=[https://<vault-name>.vault.azure.net/secrets/external-api-key/](https://orders-kv-gk-1106.vault.azure.net/secrets/external-api-key/96fe1cb29c1a42dfa1c138031ea183f1))

Step 3: Redis caching
I would use Azure Managed Redis with the cache-aside pattern for frequently requested orders.
- On a cache hit, return the cached result.
- On a cache miss, query the database and populate the cache with a five-minute TTL.
- Invalidate the relevant cache after an order is successfully committed.
- Use customer or tenant-specific cache keys where access is restricted.
Redis improves read performance but does not replace the database or its duplicate-prevention constraint.
Step 4: Application Insights
I would enable Application Insights to monitor API response times, failed requests, exceptions, database dependencies and availability. I would also configure Azure Monitor alerts for high error rates and slow responses.

If a release causes issues, I would swap the deployment slots back, provided database changes remain backward-compatible.
5. Current Implementation Status
Feature	Status
Spring Boot API and H2	Implemented locally
React table and search	Implemented locally
Frontend automated tests	Test cases prepared; run commands above to verify
GitHub Actions workflow	Configured
Azure OIDC identity mapping	Configured
Azure Key Vault and demo secret	Created
Live App Service deployment	Blocked by Azure F1 quota
Runtime Key Vault integration	Proposed; not verified
Redis and Application Insights	Proposed production design


My Azure subscription currently has a quota of zero F1 App Service instances, which prevented the live deployment. The CI workflow can still run independently by setting the GitHub repository variable ENABLE_AZURE_DEPLOYMENT=false.
6. Future Improvements
For production, I would replace H2 with PostgreSQL, add authentication and authorization, introduce database migrations, enable Redis caching and monitoring, and complete the staging-to-production deployment once Azure resources are available.


----------------------------------------------------------------------------------------------


Redis Cache
I would add Redis caching in the service layer for the GET /orders API to avoid repeated database calls.

If the data is available in Redis, I would return it directly. Otherwise, I would fetch it from the database and store it in Redis. I would set a cache expiry of 5 minutes and clear the cache after a new order is successfully created.

This helps improve response time, reduce database load and handle more requests.
Application Insights
After release, I would monitor the following:
- API response time and request count.
- Failed requests and HTTP error codes.
- Application exceptions.
- Database and Redis performance.
- Application availability.
I would also configure alerts for high error rates, slow responses and application downtime to identify and resolve issues quickly.

Note: Redis and Application Insights are proposed production improvements and have not been implemented or verified due to the Azure quota limitation.
