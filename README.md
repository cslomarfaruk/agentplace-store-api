# Store API for Agentplace test task

This is a small TypeScript API I built for the Agentplace Backend Engineer test task.
It lets a store agent check product stock and order status.
The data is sample data in `src/data.ts`. There are 10 products and 10 orders.
I kept it read only on purpose. The agent can look things up but it cannot change anything.

## Endpoints

```
GET /products/:productId/stock
GET /orders/:orderId/status
GET /health
GET /openapi.json
```

On Vercel the same routes work with `/api` in front, like `/api/products/PRD-001/stock`.

Stock example:

```bash
curl -H "Authorization: Bearer $API_TOKEN" \
  http://localhost:3000/products/PRD-001/stock
```

```json
{
  "productId": "PRD-001",
  "sku": "KB-100",
  "name": "Mechanical Keyboard",
  "stockLevel": 24,
  "inStock": true
}
```

Order example:

```bash
curl -H "Authorization: Bearer $API_TOKEN" \
  http://localhost:3000/orders/ORD-002/status
```

```json
{
  "orderId": "ORD-002",
  "status": "shipped",
  "items": [
    { "productId": "PRD-003", "quantity": 1 },
    { "productId": "PRD-005", "quantity": 2 }
  ],
  "total": 329,
  "currency": "USD",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

I do not return the customer name. The agent does not need it to answer a status question.

## Auth

The two data endpoints need a bearer token.
The token comes from the `API_TOKEN` environment variable.
Health and OpenAPI are public so I can check the deploy quickly.

Sample IDs are `PRD-001` to `PRD-010` and `ORD-001` to `ORD-010`.
`PRD-002` has zero stock. I kept that case in because the agent should say out of stock, not error.

## Errors

Errors come back as JSON with a code and a short message.

- `400` the ID format is wrong, for example `abc` instead of `PRD-001`
- `401` the token is missing or wrong
- `404` the ID looks fine but no such product or order exists
- `405` someone used POST or another method. Only GET works here.

That split matters for the agent. A 400 means ask the customer to check the ID.
A 404 means the record is not there. A 401 is my config problem, not the customer problem.

## Run locally

You need Node 20 or newer.

```bash
npm install
API_TOKEN=dev-token npm run dev
```

Then open `http://localhost:3000/health` or use the curl examples above with `dev-token`.
Run the tests with:

```bash
npm test
```

## Deploy

I deploy this on Vercel. The catch-all function in `api/[...path].ts` handles the routes.
Set `API_TOKEN` in the Vercel project environment variables before deploying.
Use a long random value there. The local dev token is only for local work.

## Agentplace agent

In Agentplace I use the Luna model for the store agent.
I give the agent two tools, one for stock and one for order status.
Each tool calls the deployed API with the bearer token in the Authorization header.
The token goes in the Agentplace secret settings, never in the agent prompt text.

The agent instructions are simple. Ask for a product ID for stock questions.
Ask for an order ID for status questions. Never guess stock or status.
If the API returns an error, explain it in plain words and ask for the right ID.

Test cases and results are in `RESULTS.md`.
