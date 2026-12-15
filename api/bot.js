export default async function handler(req, res) {
  const MAINTENANCE = false;
  const SUPPORT_USER = '@Game_Developer07';

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const ADMIN_ID = String(process.env.ADMIN_ID || '8219259239');
  const WEBAPP_URL = 'https://' + 'colorsortpuzzle07.vercel.app';
  const FIREBASE_URL = 'https://' + 'colourpaisabot-default-rtdb.asia-southeast1.firebasedatabase.app';
  const tgApi = 'https://' + 'api.telegram.org/bot' + BOT_TOKEN + '/sendMessage';

  if (req.method !== 'POST') return res.status(200).send('Color Sort Puzzle Active!');

  const body = req.body || {};

  if (MAINTENANCE) {
    if (body.type === 'withdraw') return res.status(200).json({ ok: false });
    if (body.message && body.message.chat && body.message.chat.id) {
      await fetch(tgApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: body.message.chat.id,
          text: '🛠️ <b>Color Sort Puzzle — Under Maintenance</b>\n\nWe are upgrading our servers. Please check back shortly!',
          parse_mode: 'HTML',
          reply_markup: { remove_keyboard: true }
        })
      });
    }
    return res.status(200).json({ ok: true });
  }

  if (body.type === 'withdraw') {
    const userMsg = '⏳ <b>Withdrawal Request Sent!</b>\n\n💰 <b>Amount:</b> ' + body.amount + '\n🏦 <b>Method:</b> ' + body.method + '\n🆔 <b>Details:</b> ' + body.upi + '\n\n✅ Your request is being verified and will be credited within 24 hours!';
    await fetch(tgApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: body.userId, text: userMsg, parse_mode: 'HTML' })
    });

    const adminMsg = '🚨 <b>NEW WITHDRAWAL REQUEST!</b>\n\n👤 <b>User:</b> ' + body.name + ' (<code>' + body.userId + '</code>)\n💰 <b>Amount:</b> ' + body.amount + '\n🏦 <b>Method:</b> ' + body.method + '\n🆔 <b>Details:</b> <code>' + body.upi + '</code>\n\n👉 Verify in Firebase & reply:\n<code>/pay ' + body.userId + ' ' + body.amount + '</code>';
    await fetch(tgApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: ADMIN_ID, text: adminMsg, parse_mode: 'HTML' })
    });
    return res.status(200).json({ ok: true });
  }

  if (body.message) {
    const chatId = String(body.message.chat.id);
    const text = (body.message.text || '').trim();

    if (chatId === ADMIN_ID && text.startsWith('/pay ')) {
      const parts = text.split(' ');
      const targetId = parts.slice(1, 2).join('');
      const paidAmt = parts.slice(2, 3).join('') || '₹10';
      if (targetId) {
        const receipt = '✅ <b>Withdrawal Verified & Paid!</b>\n\n🆔 <b>User ID:</b> <code>' + targetId + '</code>\n💰 <b>Amount Paid:</b> ' + paidAmt + '\n⚡ <b>Status:</b> Completed\n\nThank you for playing <b>Color Sort Puzzle</b>!';
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: targetId, text: receipt, parse_mode: 'HTML' }) });
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: ADMIN_ID, text: '✅ Receipt sent to ' + targetId, parse_mode: 'HTML' }) });
      }
      return res.status(200).json({ ok: true });
    }

        const bottomMenu = {
      keyboard: [
        [{ text: '🎮 Play Game', web_app: { url: WEBAPP_URL + '?uid=' + chatId } }],
        [{ text: '📜 Rules' }, { text: '👥 Refer and Earn' }],
        [{ text: '🎧 Customer Support' }]
      ],
      resize_keyboard: true,
      is_persistent: true
    };

    if (text.startsWith('/start')) {
      const refCode = text.slice(7).trim();
      if (refCode.startsWith('ref_')) {
        const referrerId = refCode.slice(4);
        if (referrerId && referrerId !== chatId) {
          await fetch(FIREBASE_URL + '/users/' + chatId + '/referredBy.json', {
            method: 'PUT',
            body: JSON.stringify(referrerId)
          });
        }
      }
      const welcome = '🧪 <b>Welcome to Color Sort Puzzle!</b>\n\n' +
        '• 🎨 <b>Brain Puzzle:</b> Sort colorful liquids & master 100+ fun levels!\n' +
        '• 💎 <b>Gems Rate:</b> 1,000 Gems = ₹1.10 (India) / $0.10 (Global)\n' +
        '• 🎁 <b>Level 5 Mega Bonus:</b> ₹5.00 (India) / $1.50 (Global) + Daily Streak!\n' +
        '• ⚡ <b>Fast Payouts:</b> UPI & Google Play Redeem Code (India) | Trust Wallet USDT/TRX/TON (Global)\n\n' +
        '👇 Tap <b>🎮 Play Game</b> below to start playing now!';
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: welcome, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '👥 Refer and Earn') {
      const refLink = 'https://' + 't.me/ColorPaisaBot?start=ref_' + chatId;
      const reply = '👥 <b>Refer & Earn (+1,000 Gems)</b>\n\n' +
        'Share your invite link with friends! When a friend joins & reaches <b>Level 10</b>, you get <b>+1,000 Gems [₹1.10 India / $0.10 Global]</b> & unlock lifetime withdrawals!\n\n' +
        '🔗 <b>Your Invite Link:</b>\n' + refLink;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '📜 Rules') {
      const reply = '📜 <b>Color Sort Puzzle — Official Rules</b>\n\n' +
        '• 🧩 <b>Levels & Gems:</b> Complete water sort levels to earn Gems & unlock Jackpot milestones every 5 levels!\n' +
        '• 🔥 <b>7-Day Streak:</b> Claim +300 Bonus Gems daily.\n' +
        '• 🏆 <b>Level 5 Mega Bonus:</b> Instant ₹5.00 (India) / $1.50 (Global) Cash Bonus!\n' +
        '• 👥 <b>2 Active Referral (Level 10+):</b> Mandatory once to unlock <b>Lifetime Withdrawals</b>.\n' +
        '• 💸 <b>Withdrawal:</b> Min ₹10 (1st) / ₹30 (2nd) via UPI or Google Play Redeem Code (India) • Min $5 (1st) / $10 (2nd) via Trust Wallet USDT/TRX/TON (Global).';
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '🎧 Customer Support') {
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: '🎧 <b>Customer Support</b>\n\nNeed help with gameplay or payouts? Contact our official support:\n👉 ' + SUPPORT_USER, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    }
  }
  return res.status(200).json({ ok: true });
};
