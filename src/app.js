import { createServer } from 'node:http';

import { loadRooms } from './rooms.js';

// Read once, so that a missing or broken file stops the app at startup.
const rooms = loadRooms();

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function handleRequest(req, res) {
  const [path] = req.url.split('?');

  if (req.method === 'GET' && path === '/healthz') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (req.method === 'GET' && path === '/api/rooms') {
    sendJson(res, 200, rooms);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}

/** Returns an HTTP server that is not listening yet. */
export function createApp() {
  return createServer(handleRequest);
}
