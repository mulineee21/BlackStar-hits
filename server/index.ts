import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import { execFile } from 'node:child_process';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { isSiteContent, type SiteContent } from '../src/data/siteContent';
import { isTourDateList, type TourDate } from '../src/data/tourTypes';

const app = express();
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
const projectRoot = process.cwd();
const dataDirectory = path.join(projectRoot, 'data');
const concertsFile = path.join(dataDirectory, 'concerts.json');
const siteContentFile = path.join(dataDirectory, 'siteContent.json');
const uploadsDirectory = path.join(projectRoot, 'public', 'uploads');
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? (isProduction ? '0.0.0.0' : '127.0.0.1');
const sessionCookieName = 'bsh_admin_session';
const sessionDurationMs = 8 * 60 * 60 * 1000;
const imageBodyParser = express.raw({ type: () => true, limit: '10mb' });
const adminUsername = process.env.ADMIN_USERNAME?.trim() ?? '';
const adminPassword = process.env.ADMIN_PASSWORD ?? '';
const sessionSecret = process.env.SESSION_SECRET ?? '';
const adminConfigured =
  adminUsername.length > 0 && adminPassword.length >= 12 && sessionSecret.length >= 32;
const passwordHash = adminConfigured ? scryptSync(adminPassword, sessionSecret, 64) : null;
const sessions = new Map<string, number>();
const loginAttempts = new Map<
  string,
  { failures: number; resetAt: number; blockedUntil: number }
>();
let gitSyncQueue: Promise<void> = Promise.resolve();

const monthLabels = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

function safeStringEqual(left: string, right: string): boolean {
  const leftHash = createHash('sha256').update(left).digest();
  const rightHash = createHash('sha256').update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function getSessionId(request: Request): string | undefined {
  const cookie = request
    .get('cookie')
    ?.split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${sessionCookieName}=`));

  return cookie?.slice(sessionCookieName.length + 1);
}

function isAuthenticated(request: Request): boolean {
  const sessionId = getSessionId(request);
  if (!sessionId) return false;

  const expiresAt = sessions.get(sessionId);
  if (!expiresAt || expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return false;
  }

  return true;
}

function requireAdmin(request: Request, response: Response, next: NextFunction): void {
  if (!adminConfigured) {
    response.status(503).json({
      error: 'El acceso de administración no está configurado en el servidor.',
    });
    return;
  }

  if (!isAuthenticated(request)) {
    response.status(401).json({ error: 'Inicia sesión para continuar.' });
    return;
  }

  next();
}

async function readConcerts(): Promise<TourDate[]> {
  const contents = await readFile(concertsFile, 'utf8');
  const concerts: unknown = JSON.parse(contents);
  if (!isTourDateList(concerts)) {
    throw new Error('El archivo de conciertos no tiene un formato válido.');
  }
  return concerts;
}

async function readSiteContent(): Promise<SiteContent> {
  const contents = await readFile(siteContentFile, 'utf8');
  const siteContent: unknown = JSON.parse(contents);
  if (!isSiteContent(siteContent)) {
    throw new Error('El contenido de la banda y la galería no tiene un formato válido.');
  }
  return siteContent;
}

async function saveConcerts(concerts: TourDate[]): Promise<void> {
  const temporaryFile = `${concertsFile}.${randomBytes(8).toString('hex')}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(concerts, null, 2)}\n`, 'utf8');
  await rename(temporaryFile, concertsFile);
}

async function saveSiteContent(siteContent: SiteContent): Promise<void> {
  const temporaryFile = `${siteContentFile}.${randomBytes(8).toString('hex')}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(siteContent, null, 2)}\n`, 'utf8');
  await rename(temporaryFile, siteContentFile);
}

async function removeUnusedUploads(siteContent: SiteContent): Promise<void> {
  const referencedUploads = new Set(
    [
      siteContent.heroImage,
      ...siteContent.band.members.map((member) => member.image),
      ...siteContent.gallery.map((photo) => photo.src),
    ].filter((imagePath): imagePath is string => Boolean(imagePath?.startsWith('uploads/')))
  );
  const entries = await readdir(uploadsDirectory, { withFileTypes: true });

  for (const entry of entries) {
    if (
      entry.isFile() &&
      /^[0-9a-f-]{36}\.(?:jpg|png|webp)$/i.test(entry.name) &&
      !referencedUploads.has(`uploads/${entry.name}`)
    ) {
      await unlink(path.join(uploadsDirectory, entry.name));
    }
  }
}

function runGit(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      'git',
      args,
      { cwd: projectRoot, timeout: 30_000, windowsHide: true },
      (error, stdout) => {
        if (error) {
          reject(new Error('Git no pudo completar la operación.'));
          return;
        }
        resolve(stdout);
      }
    );
  });
}

async function commitAndPushSiteData(): Promise<void> {
  const isRepository = (await runGit(['rev-parse', '--is-inside-work-tree'])).trim();
  const branch = (await runGit(['branch', '--show-current'])).trim();
  const remote = (await runGit(['remote', 'get-url', 'origin'])).trim();
  if (isRepository !== 'true' || !branch || !remote) {
    throw new Error('Este panel no está conectado a un repositorio remoto de GitHub.');
  }

  await runGit(['add', '--', 'data/concerts.json', 'data/siteContent.json', 'public/uploads']);
  const stagedFiles = (await runGit(['diff', '--cached', '--name-only'])).trim();
  if (stagedFiles) {
    const stagedPaths = stagedFiles.split(/\r?\n/);
    if (
      stagedPaths.some(
        (file) =>
          file !== 'data/concerts.json' &&
          file !== 'data/siteContent.json' &&
          !file.startsWith('public/uploads/')
      )
    ) {
      throw new Error('Hay otros cambios preparados en Git; no se incluirán en este commit.');
    }
    await runGit(['commit', '-m', 'chore: publish site content changes']);
  }

  await runGit(['push', 'origin', branch]);
}

function queueSiteDataSync(): Promise<void> {
  const operation = gitSyncQueue.then(commitAndPushSiteData);
  gitSyncQueue = operation.catch(() => undefined);
  return operation;
}

function textField(body: Record<string, unknown>, key: string, maxLength: number): string | null {
  const value = body[key];
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength ? trimmed : null;
}

function concertDetails(
  body: unknown
): Omit<TourDate, 'id' | 'completed'> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;
  const fields = body as Record<string, unknown>;
  const date = typeof fields.date === 'string' ? fields.date : '';
  const dateTimestamp = Date.parse(`${date}T00:00:00.000Z`);
  const dateIsValid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(dateTimestamp) &&
    new Date(dateTimestamp).toISOString().slice(0, 10) === date;
  const time = typeof fields.time === 'string' ? fields.time : '';
  const city = textField(fields, 'city', 80);
  const venue = textField(fields, 'venue', 160);
  const eventTitle = textField(fields, 'eventTitle', 120);
  const format = textField(fields, 'format', 100);
  const access = textField(fields, 'access', 100);
  const address = textField(fields, 'address', 200);
  const notes = typeof fields.notes === 'string' ? fields.notes.trim() : '';

  if (
    !dateIsValid ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    !city ||
    !venue ||
    !eventTitle ||
    !format ||
    !access ||
    !address ||
    notes.length > 1000
  ) {
    return null;
  }

  const concertDate = new Date(dateTimestamp);
  return {
    day: String(concertDate.getUTCDate()).padStart(2, '0'),
    month: monthLabels[concertDate.getUTCMonth()],
    year: String(concertDate.getUTCFullYear()),
    time,
    city,
    venue,
    eventTitle,
    format,
    access,
    address,
    notes,
  };
}

app.get('/api/concerts', async (_request, response) => {
  try {
    response.json(await readConcerts());
  } catch (error) {
    console.error('No se pudieron leer los conciertos:', error);
    response.status(500).json({ error: 'No se pudieron cargar los conciertos.' });
  }
});

app.get('/api/site-content', async (_request, response) => {
  try {
    response.json(await readSiteContent());
  } catch (error) {
    console.error('No se pudo leer el contenido de la banda y la galería:', error);
    response.status(500).json({ error: 'No se pudo cargar el contenido de la página.' });
  }
});

app.get('/api/admin/session', (request, response) => {
  response.set('Cache-Control', 'no-store');
  response.json({
    configured: adminConfigured,
    authenticated: adminConfigured && isAuthenticated(request),
  });
});

app.post('/api/admin/login', (request, response) => {
  response.set('Cache-Control', 'no-store');
  if (!adminConfigured || !passwordHash) {
    response.status(503).json({
      error: 'El acceso de administración no está configurado en el servidor.',
    });
    return;
  }

  const clientIp = request.ip || request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const attempts = loginAttempts.get(clientIp);

  if (attempts && attempts.blockedUntil > now) {
    response.status(429).json({ error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.' });
    return;
  }

  if (!attempts || attempts.resetAt <= now) {
    loginAttempts.set(clientIp, {
      failures: 0,
      resetAt: now + 15 * 60 * 1000,
      blockedUntil: 0,
    });
  }

  const username = typeof request.body?.username === 'string' ? request.body.username : '';
  const password = typeof request.body?.password === 'string' ? request.body.password : '';
  const usernameMatches = safeStringEqual(username, adminUsername);
  const passwordMatches =
    password.length <= 256 &&
    timingSafeEqual(scryptSync(password, sessionSecret, 64), passwordHash);

  if (!usernameMatches || !passwordMatches) {
    const updatedAttempts = loginAttempts.get(clientIp);
    if (updatedAttempts) {
      updatedAttempts.failures += 1;
      if (updatedAttempts.failures >= 5) {
        updatedAttempts.blockedUntil = now + 15 * 60 * 1000;
      }
    }
    response.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    return;
  }

  loginAttempts.delete(clientIp);
  const sessionId = randomBytes(32).toString('hex');
  sessions.set(sessionId, now + sessionDurationMs);
  response.cookie(sessionCookieName, sessionId, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProduction,
    maxAge: sessionDurationMs,
    path: '/',
  });
  response.json({ authenticated: true });
});

app.post('/api/admin/logout', (request, response) => {
  const sessionId = getSessionId(request);
  if (sessionId) sessions.delete(sessionId);
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProduction,
    path: '/',
  });
  response.json({ authenticated: false });
});

app.get('/api/admin/concerts', requireAdmin, async (_request, response) => {
  try {
    response.json(await readConcerts());
  } catch (error) {
    console.error('No se pudieron leer los conciertos para administración:', error);
    response.status(500).json({ error: 'No se pudieron cargar los conciertos.' });
  }
});

app.get('/api/admin/site-content', requireAdmin, async (_request, response) => {
  try {
    response.json(await readSiteContent());
  } catch (error) {
    console.error('No se pudo cargar el contenido para administración:', error);
    response.status(500).json({ error: 'No se pudo cargar el contenido para editar.' });
  }
});

app.post('/api/admin/site-content/uploads', requireAdmin, imageBodyParser, async (request, response) => {
  const image = Buffer.isBuffer(request.body) ? request.body : null;
  const contentType = request.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!image?.length || image.length > 10 * 1024 * 1024) {
    response.status(400).json({ error: 'Selecciona una imagen de hasta 10 MB.' });
    return;
  }

  const isPng = image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  const isWebp =
    image.toString('ascii', 0, 4) === 'RIFF' &&
    image.toString('ascii', 8, 12) === 'WEBP';
  const extension = isPng ? 'png' : isJpeg ? 'jpg' : isWebp ? 'webp' : '';
  const expectedContentType = isPng ? 'image/png' : isJpeg ? 'image/jpeg' : isWebp ? 'image/webp' : '';

  if (!extension || contentType !== expectedContentType) {
    response.status(415).json({ error: 'Formato no compatible. Usa una imagen JPG, PNG o WebP.' });
    return;
  }

  try {
    await mkdir(uploadsDirectory, { recursive: true });
    const fileName = `${randomUUID()}.${extension}`;
    await writeFile(path.join(uploadsDirectory, fileName), image, { flag: 'wx' });
    response.status(201).json({ path: `uploads/${fileName}` });
  } catch (error) {
    console.error('No se pudo guardar la imagen subida:', error);
    response.status(500).json({ error: 'No se pudo guardar la imagen en este ordenador.' });
  }
});

app.put('/api/admin/site-content', requireAdmin, async (request, response) => {
  if (!isSiteContent(request.body)) {
    response.status(400).json({ error: 'Revisa los textos, imágenes y datos de banda y galería.' });
    return;
  }

  try {
    await saveSiteContent(request.body);
    try {
      await removeUnusedUploads(request.body);
    } catch (error) {
      console.error('El contenido se guardó localmente, pero no se limpiaron imágenes antiguas:', error);
      response.status(500).json({
        error: 'El contenido se guardó localmente, pero no se pudieron quitar algunas imágenes antiguas.',
      });
      return;
    }
    try {
      await queueSiteDataSync();
    } catch (error) {
      console.error('El contenido se guardó localmente, pero no se pudo subir a GitHub:', error);
      response.status(502).json({
        error: 'Los cambios se guardaron en este ordenador, pero no se pudieron subir a GitHub. Revisa la conexión y pulsa «Sincronizar repositorio».',
      });
      return;
    }
    response.json({ saved: true, content: request.body });
  } catch (error) {
    console.error('No se pudo guardar el contenido de banda y galería:', error);
    response.status(500).json({ error: 'No se pudo guardar el contenido.' });
  }
});

app.post('/api/admin/sync', requireAdmin, async (_request, response) => {
  try {
    await queueSiteDataSync();
    response.json({ synced: true });
  } catch (error) {
    console.error('No se pudieron subir los cambios de conciertos a GitHub:', error);
    response.status(502).json({
      error: 'Los cambios siguen guardados localmente, pero no se pudieron subir a GitHub.',
    });
  }
});

app.post('/api/admin/concerts', requireAdmin, async (request, response) => {
  const details = concertDetails(request.body);
  if (!details) {
    response.status(400).json({ error: 'Revisa la fecha y completa todos los campos obligatorios.' });
    return;
  }

  try {
    const concert: TourDate = {
      id: randomUUID(),
      ...details,
      completed: false,
    };
    const concerts = await readConcerts();
    concerts.push(concert);
    await saveConcerts(concerts);
    try {
      await queueSiteDataSync();
    } catch (error) {
      console.error('El concierto se guardó localmente, pero no se pudo subir a GitHub:', error);
      response.status(502).json({
        error: 'El concierto se guardó en este ordenador, pero no se pudo subir a GitHub. Revisa la conexión y pulsa «Sincronizar repositorio».',
      });
      return;
    }
    response.status(201).json({ concert });
  } catch (error) {
    console.error('No se pudo guardar el concierto:', error);
    response.status(500).json({ error: 'No se pudo guardar el concierto.' });
  }
});

app.put('/api/admin/concerts/:id', requireAdmin, async (request, response) => {
  const details = concertDetails(request.body);
  if (!details) {
    response.status(400).json({ error: 'Revisa la fecha y completa todos los campos obligatorios.' });
    return;
  }

  try {
    const concerts = await readConcerts();
    const concert = concerts.find((item) => item.id === request.params.id);
    if (!concert) {
      response.status(404).json({ error: 'No se encontró ese concierto.' });
      return;
    }

    Object.assign(concert, details);
    await saveConcerts(concerts);
    try {
      await queueSiteDataSync();
    } catch (error) {
      console.error('El concierto se editó localmente, pero no se pudo subir a GitHub:', error);
      response.status(502).json({
        error: 'El concierto se editó en este ordenador, pero no se pudo subir a GitHub. Revisa la conexión y pulsa «Sincronizar repositorio».',
      });
      return;
    }
    response.json({ concert });
  } catch (error) {
    console.error('No se pudo editar el concierto:', error);
    response.status(500).json({ error: 'No se pudo editar el concierto.' });
  }
});

app.delete('/api/admin/concerts/:id', requireAdmin, async (request, response) => {
  try {
    const concerts = await readConcerts();
    const concertIndex = concerts.findIndex((item) => item.id === request.params.id);
    if (concertIndex === -1) {
      response.status(404).json({ error: 'No se encontró ese concierto.' });
      return;
    }

    concerts.splice(concertIndex, 1);
    await saveConcerts(concerts);
    try {
      await queueSiteDataSync();
    } catch (error) {
      console.error('El concierto se quitó localmente, pero no se pudo subir a GitHub:', error);
      response.status(502).json({
        error: 'El concierto se quitó en este ordenador, pero no se pudo subir a GitHub. Revisa la conexión y pulsa «Sincronizar repositorio».',
      });
      return;
    }
    response.json({ deleted: true });
  } catch (error) {
    console.error('No se pudo quitar el concierto:', error);
    response.status(500).json({ error: 'No se pudo quitar el concierto.' });
  }
});

app.patch('/api/admin/concerts/:id', requireAdmin, async (request, response) => {
  if (typeof request.body?.completed !== 'boolean') {
    response.status(400).json({ error: 'El estado del concierto no es válido.' });
    return;
  }

  try {
    const concerts = await readConcerts();
    const concert = concerts.find((item) => item.id === request.params.id);
    if (!concert) {
      response.status(404).json({ error: 'No se encontró ese concierto.' });
      return;
    }

    concert.completed = request.body.completed;
    await saveConcerts(concerts);
    try {
      await queueSiteDataSync();
    } catch (error) {
      console.error('El estado se guardó localmente, pero no se pudo subir a GitHub:', error);
      response.status(502).json({
        error: 'El estado se guardó en este ordenador, pero no se pudo subir a GitHub. Revisa la conexión y pulsa «Sincronizar repositorio».',
      });
      return;
    }
    response.json({ concert });
  } catch (error) {
    console.error('No se pudo actualizar el concierto:', error);
    response.status(500).json({ error: 'No se pudo actualizar el concierto.' });
  }
});

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'No se encontró ese recurso de la API.' });
});

async function startServer(): Promise<void> {
  await mkdir(dataDirectory, { recursive: true });
  await mkdir(uploadsDirectory, { recursive: true });

  if (isProduction) {
    const buildDirectory = path.join(projectRoot, 'dist');
    app.use(express.static(buildDirectory));
    app.get('*', (_request, response) => {
      response.sendFile(path.join(buildDirectory, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, host, () => {
    console.log(`Black Star Hits está disponible en http://${host}:${port}`);
    if (!adminConfigured) {
      console.warn('Panel admin desactivado: configura ADMIN_USERNAME, ADMIN_PASSWORD y SESSION_SECRET en .env.');
    }
  });
}

startServer().catch((error: unknown) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exitCode = 1;
});
