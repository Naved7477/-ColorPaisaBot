export default async function handler(req, res) {
  const MAINTENANCE = true; // <-- Kal live karne ke liye isko false kar dena!
  const SUPPORT_USER = '@ColorPaisaSupport07'; // <-- Apna naya support username yahan daal dena

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const ADMIN_ID = String(process.env.ADMIN_ID || '8219259239');
  const WEBAPP_URL = 'https://vercel.app';
  const tgApi = `https://telegram.org{BOT_TOKEN}/sendMessage`;

  if (req.method !== 'POST') return res.status(200).send('Color Paisa Bot Active!');

  const body = req.body || {};

  if (MAINTENANCE) {
    if (body.type === 'withdraw') return res.status(200).json({ ok: false });
    if (body.message?.chat?.id) {
      await fetch(tgApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: body.message.chat.id,
          text: `🛠️ <b>Color Paisa — Under Maintenance</b>\n\nThe app will remain <b>under maintenance for 1 day</b> while we upgrade our servers and fix bugs.\n\nTake a break today, and <b>come back tomorrow with a fresh mind to play!</b> 🎮✨\n\n<i>~ Thankyou Users</i>`,
          parse_mode: 'HTML',
          reply_markup: { remove_keyboard: true }
        })
      });
    }
    return res.status(200).json({ ok: true });
  }

  if (body.type === 'withdraw') {
    const msg = `💸 <b>NEW WITHDRAWAL REQUEST!</b>\n\n👤 <b>User:</b> ${body.name} (<code>${body.userId}</code>)\n💰 <b>Amount:</b> ₹${body.amount}\n🏦 <b>Method:</b> ${body.method}\n🆔 <b>Details:</b> <code>${body.payoutId}</code>\n\n✅ <i>To send receipt via bot, reply:</i>\n<code>/pay ${body.userId} ${body.amount}</code>`;
    await fetch(tgApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: ADMIN_ID, text: msg, parse_mode: 'HTML' })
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
        const receipt = `⚡ <b>PAYMENT SENT AT THE SPEED OF LIGHT!</b> ⚡\n\n👤 <b>User ID:</b> <code>${targetId}</code>\n💰 <b>Amount:</b> ₹${paidAmt}\n✅ <b>Status:</b> PAID IN UNDER 5 MINS! 🚀\n\n👇 <i>Keep playing & inviting friends:</i>\nhttps://t.me`;
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: targetId, text: receipt, parse_mode: 'HTML' }) });
        await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: ADMIN_ID, text: `✅ Receipt sent to <code>${targetId}</code> for ₹${paidAmt}!`, parse_mode: 'HTML' }) });
      }
      return res.status(200).json({ ok: true });
    }

    const bottomMenu = {
      keyboard: [
        [{ text: '🎮 Play Game', web_app: { url: WEBAPP_URL } }],
        [{ text: '📜 Transaction History' }, { text: '👥 Refer and Earn' }],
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
          await fetch(`https://firebasedatabase.app{chatId}/referredBy.json`, {
            method: 'PUT',
            body: JSON.stringify(referrerId)
          });
        }
      }
      const welcome = `🧪 <b>Welcome to Color Paisa!</b>\n\n💧 Sort colors, complete levels, and earn real rewards!\n💰 <b>1,000 Gems = ₹1.00</b> (Instant Cloud Save)\n\n👇 Tap <b>Play Game</b> below to start earning!\n\n🎮 <b>More Earning Games:</b>\n👉 https://t.me{chatId}\n👉 https://t.me{chatId}`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: welcome, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '👥 Refer and Earn') {
      const reply = `👥 <b>Refer & Earn!</b>\n\nShare your link with friends. When a friend joins & reaches Level 10, you earn <b>+250 Gems</b> & unlock withdrawals!\n\n🔗 <b>Your Link:</b>\n<code>https://t.me?start=ref_${chatId}</code>`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '📜 Transaction History') {
      const reply = `📜 <b>Transaction History</b>\n\nOpen <b>Play Game</b> and check the <b>Wallet</b> tab to view your Gems, Withdrawal status & Milestones!`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    } else if (text === '🎧 Customer Support') {
      const reply = `🎧 <b>Customer Support</b>\n\nNeed help with payouts or referrals? Contact our official support team: ${SUPPORT_USER}`;
      await fetch(tgApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: reply, parse_mode: 'HTML', reply_markup: bottomMenu }) });
    }
  }

  return res.status(200).json({ ok: true });
}
