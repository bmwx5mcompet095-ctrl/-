const RATE_LIMIT_MS = 30_000;
const recentSubmissions = new Map();

function countDigits(value) {
  return String(value ?? '').replace(/\D/g, '').length;
}

function sanitizeText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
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

  const website = sanitizeText(body.website, 100);
  if (website.length > 0) {
    return res.status(200).json({ ok: true });
  }

  const name = sanitizeText(body.name, 120);
  const phone = sanitizeText(body.phone, 32);
  const carModel = sanitizeText(body.carModel, 120);
  const comment = sanitizeText(body.comment, 500);
  const brand = sanitizeText(body.brand, 60);
  const services = Array.isArray(body.services)
    ? body.services.map((item) => sanitizeText(item, 100)).filter(Boolean).slice(0, 20)
    : [];
  const total = typeof body.total === 'number' && Number.isFinite(body.total) && body.total >= 0 ? body.total : 0;

  if (!name || countDigits(phone) < 10) {
    return res.status(400).json({ ok: false });
  }

  const now = Date.now();
  const clientIp = getClientIp(req);
  const lastAt = recentSubmissions.get(clientIp) || 0;
  if (now - lastAt < RATE_LIMIT_MS) {
    return res.status(429).json({ ok: false });
  }

  // Очищаем устаревшие записи, чтобы память не росла
  if (recentSubmissions.size > 500) {
    for (const [ip, ts] of recentSubmissions.entries()) {
      if (now - ts >= RATE_LIMIT_MS) {
        recentSubmissions.delete(ip);
      }
    }
  }

  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ ok: false });
  }

  const time = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Asia/Yekaterinburg',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

  const formattedTotal =
    total > 0
      ? `от ${String(Math.round(total)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`
      : services.length > 0
        ? 'по запросу'
        : 'не рассчитан';

  const lines = [
    'Новая заявка с сайта OTVAGA',
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Марка и модель: ${carModel || brand || 'не указана'}`,
    `Услуги: ${services.length > 0 ? services.join(', ') : 'не выбраны'}`,
    `Ориентир: ${formattedTotal}`,
    `Комментарий: ${comment || 'нет'}`,
    `Время: ${time}`,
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
      return res.status(502).json({ ok: false });
    }

    const tgData = await tgResponse.json().catch(() => null);
    if (!tgData || !tgData.ok) {
      return res.status(502).json({ ok: false });
    }

    recentSubmissions.set(clientIp, now);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ ok: false });
  }
}
