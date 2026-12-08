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

      const welcome = `🧪 <b>Welcome to Color Paisa!</b>\n\n🎨 Sort colors, complete levels, and earn real rewards!\n💎 <b>1,000 Gems = ₹1.00</b>\n🎁 Complete <b>Level 5</b> for a <b>₹5.00 Cash Bonus</b>!\n\n👇 Tap <b>🎮 Play Game</b> below to start earning!`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: welcome, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '👥 Refer and Earn') {
      const refLink = 'https://' + 't.me/ColorPaisaBot?start=ref_' + chatId;
      const reply = `👥 <b>Refer & Earn (+1,000 Gems)!</b>\n\nShare your invite link with friends. When a friend joins & reaches <b>Level 10</b>, you earn <b>+1,000 Gems (₹1.00)</b> & unlock lifetime withdrawals (2 active referrals required)!\n\n🔗 <b>Your Invite Link:</b>\n<code>${refLink}</code>`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '📜 Rules') {
      const reply = `📜 <b>Color Paisa — Official Rules</b>\n\n` +
        `🚨 <b><u>IMPORTANT REFERRAL RULE:</u></b>\n` +
        `👉 <b>2 Active Referrals (reaching Level 10+)</b> are mandatory once to unlock <b>Lifetime Withdrawals</b>!\n` +
        `👉 Every valid referral gives you <b>+1,000 Gems (₹1.00)</b> instantly.\n\n` +
        `💎 <b>Conversion:</b> 1,000 Gems = ₹1.00 (+10% Bonus).\n` +
        `💸 <b>Minimum Payout:</b> ₹10 (First time), then ₹30+.\n` +
        `🚫 <b>Anti-Cheat:</b> Multiple/fake accounts on the same device will be permanently banned.`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '💳 Transaction History') {
      const reply = `💳 <b>Transaction History</b>\n\nOpen <b>🎮 Play Game</b> and check the <b>Wallet</b> tab to view your Gems, convert to cash, or withdraw via UPI / Google Play Redeem Code!`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '🎧 Customer Support') {
      const reply = `🎧 <b>Customer Support</b>\n\nNeed help with payouts or referrals? Contact our official support team: ${SUPPORT_USER}`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    }
  }

  return res.status(200).json({ ok: true });
};
