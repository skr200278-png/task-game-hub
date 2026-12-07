const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
const panel = document.getElementById('panel');
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const sections = {
  tasks: ['📝 Task Center', 'টাস্ক তালিকা সার্ভার ও ডাটাবেস সংযুক্তির পর এখানে দেখানো হবে।'],
  games: ['🎯 Game Center', 'প্রথম গেম প্যাকেজে কুইজ ও দৈনিক চ্যালেঞ্জ যুক্ত করা হবে।'],
  wallet: ['💳 Wallet', 'এখানে পয়েন্ট, আয় ও উত্তোলনের আবেদন দেখা যাবে। বাস্তব টাকা উত্তোলন এখনো সক্রিয় নয়।'],
  referral: ['👥 Referral', 'আপনার আমন্ত্রণ লিংক ও রেফারেল হিসাব Telegram user verification চালুর পর দেখানো হবে।'],
  leaderboard: ['🏆 Leaderboard', 'লোড হচ্ছে...'],
  profile: ['👤 Profile', 'Telegram অ্যাকাউন্ট থেকে আপনার প্রোফাইল দেখানো হবে।']
};
document.querySelectorAll('[data-section]').forEach(btn => btn.addEventListener('click', async () => {
  const key = btn.dataset.section;
  const [title, desc] = sections[key];
  panel.innerHTML = `<h2>${title}</h2><p>${desc}</p>`;
  if (key === 'leaderboard') {
    try {
      const r = await fetch('/api/leaderboard');
      const j = await r.json();
      const list = (j.leaderboard || []).map((u,i)=>`<p>${i+1}. ${escapeHtml(u.first_name)} — ${bn(u.points)} পয়েন্ট</p>`).join('');
      panel.innerHTML = `<h2>${title}</h2>${list || '<p>এখনো কোনো স্কোর নেই।</p>'}`;
    } catch { panel.innerHTML += '<p>এখন তথ্য পাওয়া যাচ্ছে না।</p>'; }
  }
}));
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
