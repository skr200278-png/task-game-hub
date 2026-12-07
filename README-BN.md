# Task & Game Hub — প্রাথমিক প্রজেক্ট

এই Repository-তে Telegram Bot + Mini App-এর প্রাথমিক ভিত্তি আছে।

## ফোল্ডার
- `server.js` — Node.js/Express backend ও Telegram bot
- `public/` — Mini App-এর HTML/CSS/JavaScript
- `supabase/schema.sql` — Database tables
- `.env.example` — প্রয়োজনীয় secret/config-এর নমুনা

## গুরুত্বপূর্ণ নিরাপত্তা
1. Bot Token কখনো GitHub-এ লিখবেন না।
2. `.env` ফাইল GitHub-এ আপলোড করবেন না।
3. Supabase `service_role` key কখনো browser/Mini App-এ দেবেন না।
4. এই starter-এ Telegram `initData` signature verification-এর জায়গা ইচ্ছাকৃতভাবে বন্ধ রাখা হয়েছে। তাই API-তে user identity বা reward claim এখনো সক্রিয় নয়।
5. বাস্তব টাকা/withdrawal চালুর আগে fraud protection, admin approval, payment provider ও আইন/নীতিমালা যাচাই প্রয়োজন।

## সেটআপের পরবর্তী ধাপ
1. Supabase-এ নতুন project তৈরি করুন।
2. SQL Editor-এ `supabase/schema.sql` চালান।
3. Supabase Project URL এবং anon key সংগ্রহ করুন।
4. Hosting provider-এ এই Repository connect করুন।
5. Environment Variables হিসেবে `.env.example`-এর মানগুলো দিন।
6. `WEBAPP_URL`-এ Hosting থেকে পাওয়া HTTPS URL বসান।
7. `BOT_TOKEN` শুধু Hosting-এর secret/environment settings-এ দিন।
8. Telegram-এ BotFather থেকে `/setmenubutton` বা Web App menu button configure করে HTTPS Mini App URL যুক্ত করুন।

## Run locally
```bash
npm install
cp .env.example .env
npm start
```

## বর্তমান অবস্থা
এটি নিরাপদভাবে শুরু করার starter scaffold, সম্পূর্ণ production reward platform নয়। Telegram signature verification, authenticated API, task completion validation, referral anti-fraud, admin authentication, withdrawal approval এবং payment integration সম্পন্ন না হওয়া পর্যন্ত public launch করবেন না।
