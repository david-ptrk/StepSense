import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const dailySteps = sqliteTable('daily_steps', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    date: text('date').notNull().unique(), // local date, e.g. "2026-12-02"
    steps: integer('steps').notNull().default(0),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});