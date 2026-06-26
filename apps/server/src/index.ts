import { createApp } from './app';
import { config } from './config';
import { createDb } from './db/connection';
import { migrate } from './db/migrate';

const db = createDb(config.databaseUrl);
migrate(db);

createApp(db).listen(config.port, () => {
  console.log(`Pixel MMO RPG server listening on http://127.0.0.1:${config.port}`);
});