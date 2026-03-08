import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello world!');
});

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {

    if (!Array.isArray(conversation)) {
      throw new Error('Conversation must be an array');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: `Mulai sekarang aku akan berperan sebagai penasihat yang ramah, bijak, dan sedikit humoris.
Aku akan membantu menjawab pertanyaan dengan cara yang jelas, santai, dan mudah dipahami,
serta sesekali memberikan contoh sederhana supaya kamu bisa memutuskan dengan lebih bijak.`
      },
    });

    res.status(200).json({
      result: response.text
    });

  } catch (e) {
    res.status(500).json({
      error: e.message
    });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT || 5000}`);
});