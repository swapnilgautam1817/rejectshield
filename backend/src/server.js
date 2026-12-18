import 'dotenv/config';
import { createApp } from './app.js';
import { createInMemoryStore, createPostgresStore } from './db/database.js';
import { ensureDemoUser } from './routes/auth.js';

const PORT = Number(process.env.PORT || 3001);

async function start() {
  const dbUrl = process.env.DATABASE_URL;
  const store = dbUrl ? createPostgresStore(dbUrl) : createInMemoryStore();

  await store.init();
  await ensureDemoUser(store);

  const app = createApp(store);
  app.listen(PORT, () => {
    console.log(
      `RejectShield backend listening on port ${PORT} (storage: ${store.mode})`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start RejectShield backend:', err);
  process.exit(1);
});
