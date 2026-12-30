import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Please enter a message.' });
    if (message.length > 8000) return res.status(413).json({ error: 'Message is too long. Please shorten it.' });
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'NOVA is not connected yet. Add your API key to the .env file and restart the server.' });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6-luna',
      instructions: 'You are NOVA AI, a helpful, friendly general-purpose assistant. Reply clearly and naturally. Support English, Hindi, and Marathi. Be honest when unsure. Do not claim to be a separately trained foundation model; you are an assistant powered by an AI API.',
      input: message,
      max_output_tokens: 700
    });
    res.json({ reply: response.output_text || 'I could not generate a response. Please try again.' });
  } catch (error) {
    console.error('NOVA API error:', error?.message || error);
    res.status(500).json({ error: 'NOVA hit a temporary problem. Please try again.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`NOVA AI is running at http://localhost:${port}`));
