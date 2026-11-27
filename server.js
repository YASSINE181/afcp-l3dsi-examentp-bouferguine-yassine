const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

function readDb() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return { articles: [] };
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    let parsedBody = {};
    if (body) {
      try {
        parsedBody = JSON.parse(body);
      } catch (e) {
        parsedBody = {};
      }
    }

    const db = readDb();
    if (!Array.isArray(db.articles)) {
      db.articles = [];
    }

    // GET /articles
    if (req.method === 'GET' && pathname === '/articles') {
      const codeQuery = url.searchParams.get('code');
      if (codeQuery) {
        const filtered = db.articles.filter(a => a.code === codeQuery);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filtered));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.articles));
      return;
    }

    // POST /articles
    if (req.method === 'POST' && pathname === '/articles') {
      const newArticle = {
        id: parsedBody.id || String(Date.now()),
        code: String(parsedBody.code || '').trim(),
        designation: String(parsedBody.designation || '').trim(),
        quantite: Number(parsedBody.quantite) || 0
      };

      // Check if code already exists
      const existingIndex = db.articles.findIndex(a => a.code === newArticle.code);
      if (existingIndex !== -1) {
        db.articles[existingIndex] = { ...db.articles[existingIndex], ...newArticle };
        writeDb(db);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(db.articles[existingIndex]));
        return;
      }

      db.articles.push(newArticle);
      writeDb(db);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newArticle));
      return;
    }

    // PATCH /articles/:id or PUT /articles/:id
    const articleIdMatch = pathname.match(/^\/articles\/([^/]+)$/);
    if ((req.method === 'PATCH' || req.method === 'PUT') && articleIdMatch) {
      const targetId = articleIdMatch[1];
      const index = db.articles.findIndex(a => String(a.id) === targetId || String(a.code) === targetId);

      if (index === -1) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Article introuvable' }));
        return;
      }

      const updated = {
        ...db.articles[index],
        ...parsedBody,
        id: db.articles[index].id, // preserve id
        quantite: parsedBody.quantite !== undefined ? Number(parsedBody.quantite) : db.articles[index].quantite
      };

      db.articles[index] = updated;
      writeDb(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(updated));
      return;
    }

    // GET /articles/:id
    if (req.method === 'GET' && articleIdMatch) {
      const targetId = articleIdMatch[1];
      const item = db.articles.find(a => String(a.id) === targetId || String(a.code) === targetId);
      if (!item) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Article introuvable' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(item));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Route non trouvée' }));
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`API Serveur d'inventaire prêt sur http://localhost:${PORT}`);
  console.log(`Routes disponibles :`);
  console.log(`  GET    /articles`);
  console.log(`  POST   /articles`);
  console.log(`  PATCH  /articles/:id`);
  console.log(`  GET    /articles/:id`);
});
