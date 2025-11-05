const http = require('http');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.writeHead(200);
  res.end(JSON.stringify({ status: 'ok', message: 'Node.js server running' }));
});

server.listen(PORT, () => {
  // Keep this message concise for quick verification in terminals/CI logs
  console.log(`[server] listening on http://localhost:${PORT}`);
});


