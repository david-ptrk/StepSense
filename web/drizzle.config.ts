import { defineConfig } from 'drizzle-kit';

// With no variables set this pushes to the local file. Set both to push to Turso.
export default defineConfig({
    schema: './src/db/schema.ts',
    out: './drizzle',
    dialect: 'turso',
    dbCredentials: {
        url: process.env.TURSO_DATABASE_URL ?? 'file:stepsense.db',
        authToken: process.env.TURSO_AUTH_TOKEN,
    },
});