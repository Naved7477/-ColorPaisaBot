export default async function handler(req, res) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  const tgApi = `https://telegram.org{BOT_TOKEN}/sendMessage`;

  if (req.method !== 'POST') return res.status(200).send('Color Paisa Under Maintenance!');

  const body = req.body || {};

  if (body.type === 'withdraw') {
    return res.status(200).json({ ok: false, message: 'Under Maintenance' });
  }

  if (body.message?.chat?.id) {
    const chatId = body.message.chat.id;
    const msg = `🛠️ <b>Color Paisa — Under Maintenance</b>\n\nThe app will remain <b>under maintenance for 1 day</b> while we upgrade our servers and fix bugs.\n\nTake a break today, and <b>come back tomorrow with a fresh mind to play!</b> 🎮✨\n\n<i>~ Thankyou Users</i>`;

    await fetch(tgApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: msg,
        parse_mode: 'HTML',
        reply_markup: { remove_keyboard: true }
      })
    });
  }

  return res.status(200).json({ ok: true });
}
