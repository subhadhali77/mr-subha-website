import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/firebase.json',
  '/firebase-blueprint.json',
  '/firestore.rules',
  '/DRAFT_firestore.rules',
  '/security_spec.md',
  '/firestore.rules.test.ts',
  '/eslint.config.mjs',
]);

app.use((req, res, next) => {
  if (BLOCKED_PATHS.has(req.path)) {
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  next();
});

app.use(express.static(__dirname, { dotfiles: 'ignore' }));

// Support clean /privacy/<package_id> routes
app.get('/privacy/:packageId', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
