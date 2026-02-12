
import express from 'express';
import cors from 'cors';
import authRoutes from './controllers/auth.controller.js';
import adminRoutes from './controllers/admin.controller.js';
import prasangRoutes from './controllers/prasang.controller.js';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { internalServerError } from './utils/errors.js';
import { authValidator } from './utils/middlewares.js';
import path from 'node:path';
import { APP_CONFIG } from './app.config.js';
import { createReadStream } from 'node:fs';
import { syncFiles } from './jobs/syncFiles.js';

// import https from 'node:https';
// import { readFileSync } from 'node:fs';

const app = express();
const PORT = 3000;

// serve frontend files
// app.use('/*splat',express.static('./public/browser'));// all html files
// app.use('/styles', express.static(path.join(path.resolve('.', 'public', 'styles')))); // style/css files
// app.use('/js', express.static(path.join(path.resolve('.', 'public', 'js')))); // js files


app.use(morgan('dev'));
// Middleware
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser())
app.use('/api/auth', authRoutes);

app.get('/api/files/:file/:name', (req, res, next) => {
  const file = req.params.file
  const name = req.params.name
  const filePath = path.resolve(APP_CONFIG.FILES_ROOT, file);
  const readStream = createReadStream(filePath)
    .on('open', () => {
      res.set('Content-Type', 'application/octet-stream');
      res.set('Content-Disposition', 'attachment; filename="' + name + '"');
    })
    .on('error', () => {
      return res.status(404).send('File not found');
    });
  readStream.pipe(res);
});

app.use('/api/admin', authValidator, adminRoutes);
app.use('/api/prasang', authValidator, prasangRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  internalServerError(res);
});

// https.createServer({
//   key: readFileSync('./cert/server.key'),
//   cert: readFileSync('./cert/server.cert')
// }, app);

app.listen(PORT, (err) => {
  if (err) {
    console.error('Erorr while starting server', err);
    process.exit(-1);
  }
  console.log(`Server is running on https://localhost:${PORT}`);
});
