import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

import * as schema from './schema';

// Online: the Turso database from the environment variables.
// On your laptop with no variables set: a local file.
const client = createClient({
    url: process.env.TURSO_DATABASE_URL ?? 'file:stepsense.db',
    authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });