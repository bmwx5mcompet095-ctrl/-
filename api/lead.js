function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 500);
}

function formatServices(value) {
  if (Array.isArray(value)) {
    const items = value.map((item) => sanitizeString(item)).filter(Boolean);
    return items.join(', ').slice(0, 500);
  }
  return sanitizeString(value);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false });
  }

  const website = sanitizeString(body.website);
  if (website.length > 0) {
    return res.status(200).json({ ok: true });
  }

  const name = sanitizeString(body.name);
  const phone = sanitizeString(body.phone);
  const car = sanitizeString(body.car ?? body.carModel ?? body.brand);
  const comment = sanitizeString(body.comment);
  const services = formatServices(body.services);

  if (!name || !phone) {
    return res.status(400).json({ ok: false });
  }

  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ ok: false });
  }

  const lines = [
    'Новая заявка OTVAGA',
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Авто: ${car || 'не указано'}`,
    `Услуги: ${services || 'не выбраны'}`,
    `Комментарий: ${comment || 'нет'}`,
  ];

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
      }),
    });

    if (!tgResponse.ok) {
      return res.status(500).json({ ok: false });
    }

    const tgData = await tgResponse.json().catch(() => null);
    if (!tgData || !tgData.ok) {
      return res.status(500).json({ ok: false });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ ok: false });
  }
}
