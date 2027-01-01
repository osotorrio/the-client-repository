# Contributing to Room Booker

## Run and test

- `npm start` runs the app on port 3000, or on the port set in `PORT`.
- `npm test` runs all the tests.

There are no dependencies, so `npm install` is not needed.

## Code

- Write plain JavaScript with ES modules, for Node.js 22 or later.
- Add no runtime dependencies. Use what Node.js provides, such as `node:http`.
- Server code goes in `src/`. `src/app.js` exports `createApp()`, which returns
  a server that is not listening yet; `src/server.js` starts it.

## Responses

- Every JSON response has the header
  `Content-Type: application/json; charset=utf-8`.
- Errors are JSON objects with an `error` field holding a sentence a person can
  read, for example `{"error":"Not found"}`.

## Tests

- Tests go in `test/`, in files named `*.test.js`, and use `node:test` and
  `node:assert`.
- HTTP tests start the app on `127.0.0.1` with port 0, never on a fixed port,
  and close it afterwards.
