import { Suspense, use } from 'react';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import Link from 'next/link';

import { db } from '@/db';
import { dailySteps } from '@/db/schema';
import { logoutAction, updateGoalAction } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';
import { computeStreaks, computeWeek } from '@/lib/stats';
import { listAchievements } from '@/lib/achievements';

const DAYS = 14;

function dateKey(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  
  const goal = user.dailyGoal;
  
  const rows = await db
    .select()
    .from(dailySteps)
    .where(eq(dailySteps.userId, user.id))
    .orderBy(desc(dailySteps.date))
    .limit(DAYS)
    .all();
  const byDate = new Map(rows.map((r) => [r.date, r.steps]));
  
  // The last 14 days, with 0 for days that have no row
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (DAYS - 1- i));
    const key = dateKey(d);
    return {
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      steps: byDate.get(key) ?? 0,
    };
  });
  
  const today = days[days.length - 1];
  const streaks = await computeStreaks(user.id, goal, today.key);
  const week = await computeWeek(user.id, goal, today.key);
  const badges = await listAchievements(user.id);
  const earnedCount = badges.filter((b) => b.earned).length;
  const activeDays = days.filter((d) => d.steps > 0);
  const total = days.reduce((sum, d) => sum + d.steps, 0);
  const average = activeDays.length ? Math.round(total / activeDays.length) : 0;
  const best = days.reduce((a, b) => (b.steps > a.steps ? b : a));
  const max = Math.max(goal, ...days.map((d) => d.steps));
  const progress = Math.min(100, Math.round((today.steps / goal) * 100));
  
  return (
    <>
      <div className="flex items-center justify-between text-sm">
        <span className="opacity-60">{user.email}</span>
        <div className="flex items-center gap-4">
          <Link href="/settings" className="underline">
            Settings
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="underline">
              Log out
            </button>
          </form>
        </div>
      </div>
      
      <section className="rounded-2xl border border-black/10 p-6 dark:border-white/15">
        <p className="text-sm opacity-60">Today</p>
        <p className="text-5xl font-bold">{today.steps.toLocaleString()}</p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-sm opacity-60">
          {progress}% of {goal.toLocaleString()} step goal
        </p>
        <form action={updateGoalAction} className="mt-3 flex items-center gap-2 text-sm">
          <label htmlFor="goal" className='opacity-60'>
            Daily goal
          </label>
          <input
            id='goal'
            name='goal'
            type="number"
            min={1000}
            max={100000}
            defaultValue={goal}
            required
            className='w-28 rounded-lg border border-black/20 bg-transparent p-2 dark:border-white/25'
          />
          <button type='submit' className='rounded-lg bg-sky-500 px-3 py-2 text-white'>
            Save
          </button>
        </form>
      </section>
      
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label={`${DAYS}-day total`} value={total.toLocaleString()} />
        <Stat label="Daily average" value={average.toLocaleString()} />
        <Stat label="Best day" value={best.steps.toLocaleString()} />
        <Stat label="Day streak" value={`${streaks.current} (best ${streaks.best})`} />
      </section>
      
      <section className="flex flex-col gap-3">
        <p className="text-sm opacity-60">Last 7 days</p>
        <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
          <Stat label='Total' value={week.total.toLocaleString()} />
          <Stat label='Daily average' value={week.average.toLocaleString()} />
          <Stat label='Goal hit' value={`${week.daysHit} / 7 days`} />
          <Stat
            label='vs previous 7 days'
            value={
              week.changePercent === null
                ? '-'
                : `${week.changePercent > 0 ? '+' : ''}${week.changePercent}%`
            }
          />
        </div>
      </section>
      
      <section className="rounded-2xl border border-black/10 p-6 dark:border-white/15">
        <p className="mb-4 text-sm opacity-60">Last {DAYS} days</p>
        <div className="relative flex h-48 items-end gap-1.5">
          <div
            className="absolute left-0 right-0 border-t border-dashed border-emerald-500/60"
            style={{ bottom: `${(goal / max) * 100}%` }}
          />
          {days.map((d) => (
            <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={`${d.key}: ${d.steps}`}>
              <div
                className={d.steps >= goal ? 'bg-emerald-500' : 'bg-sky-500'}
                style={{ height: `${(d.steps / max) * 100}%`, minHeight: d.steps ? 2 : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5 text-xs opacity-60">
          {days.map((d) => (
            <span key={d.key} className="flex-1 text-center">
              {d.label}
            </span>
          ))}
        </div>
      </section>
      
      <section className="flex flex-col gap-3">
        <p className="text-sm opacity-60">
          Achievements ({earnedCount} / {badges.length})
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges.map((b) => (
            <div
              key={b.key}
              title={b.description}
              className={`rounded-2x1 border p-4 ${
                b.earned
                  ? 'border-emerald-500/60'
                  : 'border-black/10 opacity-40 dark:border-white/15'
              }`}
            >
              <p className="text-sm font-semibold">{b.name}</p>
              <p className="text-xs opacity-60">{b.earned ? `Earned ${b.date}` : b.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-black/10 p-4 dark:border-white/15">
      <p className="text-xs opacity-60">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">StepSense</h1>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
