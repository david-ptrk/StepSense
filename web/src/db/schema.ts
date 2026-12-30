import { sqliteTable, text, integer, unique } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    dailyGoal: integer('daily_goal').notNull().default(10000),
    heightCm: integer('height_cm'),
    weightKg: integer('weight_kg'),
    profileChangedAt: integer('profile_changed_at').notNull().default(0), // ms since 1970
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const passwordResets = sqliteTable('password_resets', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
        .notNull()
        .unique()
        .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const sessions = sqliteTable('sessions', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
});

export const dailySteps = sqliteTable(
    'daily_steps',
    {
        id: integer('id').primaryKey({ autoIncrement: true }),
        userId: integer('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        date: text('date').notNull(), // local date, e.g. "2026-12-02"
        steps: integer('steps').notNull().default(0),
        updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
    },
    (t) => [unique().on(t.userId, t.date)],
);

export const achievements = sqliteTable(
    'achievements',
    {
        id: integer('id').primaryKey({ autoIncrement: true }),
        userId: integer('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        key: text('key').notNull(), // e.g. "streak_7"
        date: text('date').notNull(), // the day it was earned, e.g. "2026-12-24"
    },
    (t) => [unique().on(t.userId, t.key)],
);
