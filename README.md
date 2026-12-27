# Assignment 2 — Web Application Architecture with Express

## Student Information
- **Full Name:** Nurasyl Ilyas
- **Group:** SE-2536
- **Student ID:** 254188
- **Last Digit of Student ID:** 8
- **Variant:** 8 — Contacts API (`/api/contacts`)

## How to Install and Run
Requires **Node.js 22+** and **npm**.

```bash
npm install
npm start       # production run (node src/server.js)
npm run dev     # development run with auto-reload (nodemon src/server.js)
```

The server listens on `http://localhost:3000` by default (configurable via `PORT`).

## Endpoints
| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/` | API info object | 200 | 405 |
| GET | `/api/contacts` | List all contacts (optional `?group=<value>`) | 200 | 405 |
| GET | `/api/contacts/:id` | Get one contact by ID | 200 | 404, 405 |
| POST | `/api/contacts` | Create a new contact | 201 + `Location` | 400, 405 |
| PUT | `/api/contacts/:id` | Replace an existing contact | 200 | 400, 404, 405 |
| PATCH | `/api/contacts/:id` | Partially update a contact | 200 | 400, 404, 405 |
| DELETE | `/api/contacts/:id` | Delete a contact | 204 | 404, 405 |

### Contact Validation Rules
- **Required fields (`POST`, `PUT`):** `name` (non-empty string) and `email` (string containing `@`).
- **Optional fields:** `phone` (string) and `group` (`family`, `friends`, or `work`).
- `PUT` removes omitted optional fields; `PATCH` validates only supplied fields and keeps the rest.
- Unknown keys and client values for `id`, `createdAt`, and `updatedAt` are ignored.
- Validation middleware runs before the controller, so an invalid body returns `400` even if the ID does not exist.
- The `group` filter (`?group=`) matches case-insensitively.

## Architecture
Every incoming request first passes through the `requestId` middleware (attaching a UUID via `crypto.randomUUID()` to `req.id` and the `X-Request-Id` response header) and the `logger` middleware (logging timestamp, short request ID, method, URL, status code, and duration on `finish`). Next, `express.json()` parses JSON bodies and routes the request to either `GET /` or the `/api/contacts` Express router. On `POST`, `PUT`, and `PATCH`, the reusable `validate` middleware runs validation rules defined in the model before calling the controller, returning `400` with all validation problems in `error.details` if invalid. The controller reads from `req`, calls async `fs/promises` methods in the model (which never touches `req`/`res`), and sends a consistent JSON response; unknown paths fall through to `notFound` (`404`), and any thrown or async error reaches the centralized four-argument `errorHandler` middleware registered last.

## What Express Replaced
1. **Manual HTTP routing and URL parsing:** Replaced `if (req.method === ... && pathname === ...)` chains, regex matching, and `new URL()` parsing from `src/router.js` with `express.Router()`, `req.params`, and `req.query`.
2. **Manual JSON body stream reading:** Replaced the `for await (const chunk of req)` loop and manual `JSON.parse()` in `src/utils.js` with `express.json()`.
3. **Manual response serialization and headers:** Replaced `res.writeHead(status, { "Content-Type": ... })` and `res.end(JSON.stringify(...))` with `res.status()`, `res.json()`, and `res.set()`.
4. **Manual 405 method checks and error handling:** Replaced manual method fallbacks and nested `try/catch` blocks with `router.route().all()`, Express 5 automatic async error forwarding, and a centralized `(err, req, res, next)` error handler.

## Postman Collection
Import `postman/assignment2.postman_collection.json` (Collection v2.1) into Postman to test all API endpoints and all 5 error cases: invalid JSON (`400`), validation error (`400`), record not found (`404`), unsupported method (`405`), and unknown path (`404`).

## AI Usage Statement
AI tools (Gemini) were used to review Assignment 2 requirements, align the Express 5 MVC structure with Assignment 1 (`westnur/assignment1-Ilyas`), and draft the README and Postman test collection
