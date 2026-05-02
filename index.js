const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const port = 3000;
const logPath = path.join(__dirname, 'visitors.log');
const backupPath = path.join(__dirname, 'backup.log');

function ensureLogFile() {
  if (!fs.existsSync(logPath)) {
    fs.writeFileSync(logPath, '', 'utf8');
  }
}

function sendJson(res, data, status = 200) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload, 'utf8'),
  });
  res.end(payload);
}

function sendText(res, text, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text, 'utf8'),
  });
  res.end(text);
}

function handleUpdateUser(res) {
  ensureLogFile();
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logPath, `${timestamp}\n`, 'utf8');
  sendText(res, `Added visitor entry: ${timestamp}`);
}

function handleSaveLog(res) {
  ensureLogFile();
  const contents = fs.readFileSync(logPath, 'utf8');
  sendText(res, contents);
}

function handleBackup(res) {
  ensureLogFile();
  fs.copyFileSync(logPath, backupPath);
  sendText(res, 'Backup created successfully.');
}

function handleClearLog(res) {
  ensureLogFile();
  fs.writeFileSync(logPath, '', 'utf8');
  sendText(res, 'visitors.log cleared successfully.');
}

function handleServerInfo(res) {
  const info = {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    uptime: os.uptime(),
    cpus: os.cpus().length,
    totalMemory: os.totalmem(),
    freeMemory: os.freemem(),
  };

  sendJson(res, info);
}

const routes = {
  'GET:/updateUser': handleUpdateUser,
  'GET:/saveLog': handleSaveLog,
  'POST:/backup': handleBackup,
  'GET:/clearLog': handleClearLog,
  'GET:/serverInfo': handleServerInfo,
};

const server = http.createServer((req, res) => {
  const routeKey = `${req.method}:${req.url}`;
  const handler = routes[routeKey];

  if (!handler) {
    sendText(res, 'Not Found', 404);
    return;
  }

  try {
    handler(res);
  } catch (error) {
    sendText(res, `Server error: ${error.message}`, 500);
  }
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});