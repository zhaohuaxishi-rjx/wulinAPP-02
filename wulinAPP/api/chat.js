const ZHIPU_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ZHIPU_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: '服务器未配置 API Key' });
  }

  const { prompt } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ error: '缺少 prompt 参数' });
  }

  try {
    const response = await fetch(ZHIPU_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.ZHIPU_MODEL || 'glm-4-flash',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      const text = await response.text();
      let msg = '天机有变，请稍候再试';
      try {
        const err = JSON.parse(text);
        if (err.error?.message) msg = err.error.message;
      } catch (_) {}

      if (response.status === 429) {
        return res.status(429).json({ error: '仙务繁忙，请稍候再请' });
      }
      if (response.status >= 500) {
        return res.status(502).json({ error: '天机紊乱，仙阁震动，请稍候再试' });
      }
      return res.status(response.status).json({ error: msg });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({ content });
  } catch (err) {
    return res.status(500).json({ error: '灵讯受阻，天地灵气不稳' });
  }
}