# Room Booker

Room Booker is a meeting-room booking app for a small office. It is built one
step at a time: today it is a small HTTP server with a health endpoint; rooms,
bookings and a web page will follow.

## Run it

You need Node.js 22 or later. There is nothing to install.

```sh
npm start
```

The app listens on port 3000. Set `PORT` to use another one:

```sh
PORT=8080 npm start
```

Check that it is up with `curl http://localhost:3000/healthz`, which answers
`{"status":"ok"}`.

## Test it

```sh
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the conventions of the project and
[ARCHITECTURE.md](ARCHITECTURE.md) for how the app is built.
