module.exports = async function handler(req, res) {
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
    const userMsg = `⏳ <b>Withdrawal Request Sent!</b>\n\n💰 <b>Amount:</b> ₹${body.amount}\n💳 <b>Method:</b> ${body.method}\n🆔 <b>Details:</b> <code>${body.payoutId}</code>\n\n🔍 <b>Status:</b> Under Verification (24–48 hours). You will receive an official receipt here once paid!`;
    await fetch(tgApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: body.userId, text: userMsg, parse_mode: 'HTML' })
    });

    const adminMsg = `🚨 <b>NEW WITHDRAWAL REQUEST!</b>\n\n👤 <b>User:</b> ${body.name} (<code>${body.userId}</code>)\n💰 <b>Amount:</b> ₹${body.amount}\n💳 <b>Method:</b> ${body.method}\n🆔 <b>ID:</b> <code>${body.payoutId}</code>\n\n✅ To send paid receipt, reply:\n<code>/pay ${body.userId} ${body.amount}</code>`;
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
      const paidAmt = parts.slice(2, 3).join('') || '10';
      if (targetId) {
        const receipt = `✅ <b>Withdrawal Verified & Paid!</b>\n\n🆔 <b>User ID:</b> <code>${targetId}</code>\n💰 <b>Amount Paid:</b> ₹${paidAmt}\n🎉 Thank you for playing <b>Color Paisa</b>! Keep sorting & earning!`;
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: targetId, text: receipt, parse_mode: 'HTML' }) });
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: ADMIN_ID, text: `✅ Paid receipt sent to <code>${targetId}</code> for ₹${paidAmt}!`, parse_mode: 'HTML' }) });
      }
      return res.status(200).json({ ok: true });
    }

    const bottomMenu = {
      keyboard: [
        [{ text: '🎮 Play Game', web_app: { url: `${WEBAPP_URL}?uid=${chatId}` } }],
        [{ text: '💳 Transaction History' }, { text: '👥 Refer and Earn' }],
        [{ text: '📜 Rules' }, { text: '🎧 Customer Support' }]
      ],
      resize_keyboard: true,
      is_persistent: true
    };

    if (text.startsWith('/start')) {
      const refCode = text.slice(7).trim();
      if (refCode.startsWith('ref_')) {
        const referrerId = refCode.slice(4);
        if (referrerId && referrerId !== chatId) {
          await fetch(`${FIREBASE_URL}/users/${chatId}/referredBy.json`, {
            method: 'PUT',
            body: JSON.stringify(referrerId)
          });
        }
      }

            const welcome = '🧪 <b>Welcome to Color Sort Puzzle!</b>\n\n🎨 Sort colorful liquids, master levels, and collect exciting rewards!\n💎 <b>1,000 Gems = ₹1.10 / $0.10</b>\n🎁 <b>Level 5 Mega Bonus: ₹5.00 / $1.50!</b>\n\n👇 Tap <b>🎮 Play Game</b> below to start playing!';
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: welcome, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '👥 Refer and Earn') {
      const refLink = 'https://' + 't.me/ColorPaisaBot?start=ref_' + chatId;
      const reply = '👥 <b>Refer & Earn (+1,000 Gems)</b>\n\nShare your invite link with friends. When a friend joins and reaches <b>Level 10</b>, you get <b>+1,000 Gems</b> and unlock lifetime withdrawals!\n\n🔗 <b>Your Invite Link:</b>\n' + refLink;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '📜 Rules') {
      const reply = '📜 <b>Color Sort Puzzle — Official Rules</b>\n\n' +
        '• <b>1 Active Referral (Level 10+)</b> is mandatory once to unlock <b>Lifetime Withdrawals</b>.\n' +
        '• <b>India (₹):</b> Level 5 Bonus ₹5 • Min Withdraw ₹10 (1st) / ₹30 (2nd) via <b>Google Play Redeem Code / UPI</b>.\n' +
        '• <b>Global ($):</b> Level 5 Bonus $1.50 • Min Withdraw $5 (1st) / $10 (2nd) via <b>Trust Wallet (USDT / TRX / TON)</b>.\n' +
        '• Multiple accounts or VPN abuse will result in disqualification.';
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '💳 Transaction History') {
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: '💳 <b>Transaction History</b>\n\nAll verified payouts are processed within 24 hours. Check your Wallet inside the game for live status!', parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '🎧 Customer Support') {
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: '🎧 <b>Customer Support</b>\n\nNeed help with gameplay or payouts? Message ' + SUPPORT_USER, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    }
  }
  return res.status(200).json({ ok: true });
};
