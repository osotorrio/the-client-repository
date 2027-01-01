import { createApp } from './app.js';

const port = process.env.PORT || 3000;
const server = createApp();

// The object form rejects an invalid PORT; listen('abc') would open a socket file.
server.listen({ port }, () => {
  console.log(`Room Booker is listening on http://localhost:${server.address().port}`);
});
