# Architecture overview

Room Booker is meant to become a meeting-room booking app for a small office.
Today it is one Node.js process that serves one HTTP endpoint, `GET /healthz`.
It has no rooms, bookings, web page, database or users yet, and no runtime
dependencies.

This page describes version 0.1.0 as it is in the repository. To run the app,
see the [README](README.md); for the coding rules, see
[CONTRIBUTING](CONTRIBUTING.md).

## System context

```mermaid
flowchart LR
    client["HTTP client<br/>(curl, a monitor, a browser)"]
    subgraph process["Node.js process (22 or later)"]
        server["src/server.js<br/>entry point"]
        app["src/app.js<br/>routing and responses"]
        http["node:http<br/>HTTP server"]
    end
    env["PORT<br/>environment variable"]
    stdout["Standard output"]

    env --> server
    server -->|"createApp(), then listen()"| app
    app -->|"createServer(handleRequest)"| http
    client <-->|"HTTP/1.1, JSON"| http
    server -->|"one startup line"| stdout
```

The process calls no other system and stores nothing. Restarting it loses no
data, because it holds none.

## Components

| File | Responsibility | Depends on |
| --- | --- | --- |
| `src/server.js` | Entry point. Reads `PORT`, creates the app, starts listening and prints the address. | `src/app.js` |
| `src/app.js` | Everything about HTTP. Exports only `createApp()`. | `node:http` |
| `test/app.test.js` | Tests the app through real HTTP requests. | `src/app.js`, `node:test`, `node:assert` |

Inside `src/app.js`:

- `createApp()` returns an HTTP server that is not listening yet.
- `handleRequest(req, res)` is the router: it compares the method and path, and
  falls through to a 404.
- `sendJson(res, status, body)` writes every response, so the status and the
  content type are set in one place.

The split between the two source files is the main design decision. Importing
`src/app.js` opens no port, so tests can start the app on a free port of their
own. Importing `src/server.js` starts the real server.

## Request flow

```mermaid
sequenceDiagram
    participant C as Client
    participant N as node:http
    participant H as handleRequest
    participant J as sendJson

    C->>N: GET /healthz?verbose=1
    N->>H: req, res
    H->>H: Drop the query string
    alt GET and path is /healthz
        H->>J: 200, status ok
    else anything else
        H->>J: 404, error Not found
    end
    J-->>C: JSON response
```

## HTTP interface

| Request | Status | Body |
| --- | --- | --- |
| `GET /healthz` | 200 | `{"status":"ok"}` |
| Anything else | 404 | `{"error":"Not found"}` |

- Both responses have `Content-Type: application/json; charset=utf-8`.
- The query string is ignored. The path must match exactly: `/healthz/` and
  `/HEALTHZ` answer 404.
- A known path with another method also answers 404, not 405. This includes
  `HEAD /healthz`, which matters if a monitor checks with `HEAD`.
- The health endpoint shows that the process answers requests. It checks
  nothing else, as there is nothing else to check yet.

## Configuration and runtime behaviour

`PORT` is the only setting. The app does not load `.env` files.

| Situation | What happens |
| --- | --- |
| `PORT` unset or empty | Listens on 3000. |
| `PORT=0` | Listens on a free port chosen by the system, and prints it. |
| `PORT` is not a valid port, such as `abc` | Exits with code 1 and `ERR_SOCKET_BAD_PORT`. |
| The port is in use | Exits with an error, `EADDRINUSE`. |
| `SIGTERM` | Stops at once. There is no handler that lets open requests finish. |

The server listens on all network interfaces, not only on `localhost`, although
the startup line prints a `localhost` address. Timeouts and header limits are
the Node.js defaults.

## Design decisions

| Decision | Benefit | Cost |
| --- | --- | --- |
| No runtime dependencies | Nothing to install or keep patched except Node.js. | Routing, body parsing and validation must be written by hand. |
| Plain JavaScript with ES modules | No build step: the code in the repository is the code that runs. | No static type checking. |
| `createApp()` separate from `listen()` | Tests use the real server without a fixed port. | None of note. |
| JSON for every response, errors included | Clients handle one format. | The planned web page will need a second kind of response. |

The first three are rules in [CONTRIBUTING](CONTRIBUTING.md), as is the format of
JSON responses and errors.

## Testing and delivery

`npm test` runs Node's built-in test runner. Before the tests, the app starts on
`127.0.0.1` with port 0; the tests call it with `fetch`; afterwards it is closed.
They cover the health response, the ignored query string and the 404 response.
They do not cover `src/server.js`, so `PORT` handling and startup are untested.

The repository has no linter, CI workflow, container image or deployment
configuration. Running the app means running `npm start` on a machine with
Node.js 22 or later.

## Current limits

These are facts about today's code to weigh before the app holds real data:

- **Security:** there is no authentication, authorisation, rate limiting or TLS.
  Anyone who can reach the port can call the app.
- **Observability:** the startup line is the only log the app writes. Requests
  are not logged, and there are no metrics.
- **Error handling:** `handleRequest` has no catch-all. An exception thrown in
  it would stop the process instead of answering 500.
- **Persistence:** there is no storage and no choice of one yet.

## Where the next features touch the design

The README names rooms, bookings and a web page as the next steps. None of them
is designed yet. In the current structure:

- **New endpoints** start as branches in `handleRequest`. Paths with parameters
  and request bodies have no support yet and will need it.
- **Rooms and bookings** need a place to keep data, and a rule that stops two
  bookings from overlapping. Passing the store to `createApp()` would let each
  test use its own.
- **The web page** needs responses that are not JSON, next to `sendJson`.

Update this page in the same pull request as a change that makes it untrue.
