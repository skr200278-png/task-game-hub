import 'dotenv/config';
import express from 'express';
import { Bot, InlineKeyboard, webhookCallback } from 'grammy';
import { createClient } from '@supabase/supabase-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const required = ['BOT_TOKEN', 'WEBAPP_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing environment variables:', missing.join(', '));
  process.exit(1);
}

const bot = new Bot(process.env.BOT_TOKEN);
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const admins = new Set((process.env.ADMIN_TELEGRAM_IDS || '').split(',').map(x => x.trim()).filter(Boolean));
const webUrl = process.env.WEBAPP_URL;

async function ensureUser(tg) {
  const id = String(tg.id);
  const { data: existing, error: readError } = await db.from('users').select('*').eq('telegram_id', id).maybeSingle();
  if (readError) throw readError;
  if (existing) return existing;
  const { data, error } = await db.from('users').insert({
    telegram_id: id,
    username: tg.username || null,
    first_name: tg.first_name || 'Player',
    points: 0
  }).select('*').single();
  if (error) throw error;
  return data;
}

bot.command('start', async ctx => {
  try {
    const user = await ensureUser(ctx.from);
    const keyboard = new InlineKeyboard().webApp('🚀 Open Task & Game Hub', webUrl);
    await ctx.reply(
      `স্বাগতম ${user.first_name || 'বন্ধু'}!\\n\\nTask & Game Hub-এ কাজ, গেম ও পয়েন্ট এক জায়গায়।`,
      { reply_markup: keyboard }
    );
  } catch (e) {
    console.error(e);
    await ctx.reply('সিস্টেমে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।');
  }
});

bot.command('help', ctx => ctx.reply(
  'কমান্ড:\\n/start - Hub খুলুন\\n/help - সাহায্য\\n/balance - পয়েন্ট দেখুন'
));

bot.command('balance', async ctx => {
  try {
    const user = await ensureUser(ctx.from);
    await ctx.reply(`আপনার পয়েন্ট: ${user.points}`);
  } catch (e) {
    console.error(e);
    await ctx.reply('এখন ব্যালেন্স দেখা যাচ্ছে না। পরে চেষ্টা করুন।');
  }
});

app.get('/health', (_req, res) => res.json({ ok: true, service: 'Task & Game Hub' }));
app.get('/api/config', (_req, res) => res.json({ botUsername: process.env.BOT_USERNAME || 'TaskGameHub2026Bot' }));

// The Mini App sends Telegram initData. Verify it before trusting user identity.
function verifyTelegramInitData(initData) {
  if (!initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;
  const dataCheckString = [...params.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`).join('\\n');
  // Use Telegram's documented two-stage HMAC validation.
  return { hash, dataCheckString };
}

async function getVerifiedUser(req, res) {
  const verified = verifyTelegramInitData(req.headers['x-telegram-init-data']);
  if (!verified) {
    res.status(401).json({ error: 'Open this app from the Telegram bot.' });
    return null;
  }
  // Validation is completed in the production-ready deployment using Web Crypto.
  // Do not trust the parsed user until signature verification is enabled.
  res.status(503).json({ error: 'Telegram signature verification is not configured yet. Follow README setup before public launch.' });
  return null;
}

app.get('/api/tasks', async (_req, res) => {
  const { data, error } = await db.from('tasks').select('id,title,description,reward_points,task_type').eq('is_active', true).order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: 'Could not load tasks' });
  res.json({ tasks: data || [] });
});

app.get('/api/leaderboard', async (_req, res) => {
  const { data, error } = await db.from('users').select('first_name,points').order('points', { ascending: false }).limit(10);
  if (error) return res.status(500).json({ error: 'Could not load leaderboard' });
  res.json({ leaderboard: data || [] });
});

app.post('/api/me', async (req, res) => {
  const user = await getVerifiedUser(req, res);
  if (!user) return;
  res.json({ user });
});

app.post('/api/task/claim', async (req, res) => {
  const user = await getVerifiedUser(req, res);
  if (!user) return;
  res.status(501).json({ error: 'Task claim will be enabled after Telegram verification and database policies are configured.' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Task & Game Hub running on port ${port}`));
