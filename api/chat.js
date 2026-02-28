export default async function handler(req, res) {
  try {
    const { method } = req;
    if (method === 'OPTIONS') {
      return res.status(200).setHeader('Access-Control-Allow-Origin', '*').setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS').send();
    }
    if (method !== 'POST') {
      return res.status(405).setHeader('Access-Control-Allow-Origin', '*').setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS').json({ error: 'Method not allowed' });
    }
    const { keywords, theme, style } = req.body;
    if (!keywords && !theme && !style) {
      return res.status(400).setHeader('Access-Control-Allow-Origin', '*').setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS').json({ error: 'Please provide keywords, theme, or style' });
    }
    const systemPrompt = `Generate a list of unique prompts for Midjourney/DALL-E based on the following input: ${keywords ? `Keywords: ${keywords}` : ''} ${theme ? `Theme: ${theme}` : ''} ${style ? `Style: ${style}` : ''}. The prompts should be detailed and inspiring for artists and designers.`;
    const messages = [{ role: 'system', content: systemPrompt }];
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1024
      })
    });
    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    return res.status(200).setHeader('Access-Control-Allow-Origin', '*').setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS').json({ prompts: aiResponse.split('\n') });
  } catch (error) {
    console.error(error);
    return res.status(500).setHeader('Access-Control-Allow-Origin', '*').setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS').json({ error: 'Internal server error' });
  }
}