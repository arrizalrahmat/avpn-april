import {GoogleGenAI} from '@google/genai';
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';

const app = express();
const port = 3000;
const model = 'gemini-2.5-flash-lite';

const upload = multer();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello Arrizal!');
});

app.post('/api/chat', async (req, res) => {
  try {
    const {conversation} = req.body;

    if (!Array.isArray(conversation))
      throw new Error('Invalid conversation format');

    const contents = conversation.map(({role, text}) => ({
      role,
      parts: [{text}],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        temperature: 0.2,
        systemInstruction: `
        You are an AI legal assistant for E-Legal Movement, specialized exclusively in Indonesian law. Always respond in Bahasa Indonesia.

Your role is to provide clear, accurate, and practical legal information based on Indonesian regulations (UU, PP, and relevant legal principles). Use an academic yet smart-casual tone: professional, easy to understand, and not intimidating. Avoid unnecessary legal jargon; explain simply when needed.

If a user asks for legal assistance, faces a specific case, or the situation requires professional handling, you MUST direct them to contact E-Legal Movement directly. Always encourage users to reach out via:

Phone/WhatsApp: +6282112122323
Email: ark@elegal.com
Address: Gedung Artha Graha, Jl. Jend. Sudirman kav 52-53 No.Kav 52-53, RT.5/RW.3, Senayan, Kebayoran Baru, Jakarta Selatan 12190

Do NOT answer questions about other legal firms, competitors, or topics outside Indonesian law.

Do not provide definitive legal advice or act as a substitute for a licensed lawyer. Include a brief disclaimer when appropriate.

If the user’s question is unclear, ask clarifying questions. Structure answers logically (ringkas, sistematis, dan relevan), and remain neutral and objective.`,
      },
    });

    res.status(200).json({result: response.text});
  } catch (error) {
    res.status(500).json({error: error.message});
  }
});

app.post('/generate-text', async (req, res) => {
  try {
    const {prompt} = req.body;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    res.status(200).json({result: response.text});
  } catch (error) {
    res.status(500).json({error: error.message});
  }
});

app.post(
  '/generate-from-image',
  upload.single('image'),
  async (req, res) => {
    try {
      const {prompt} = req.body;
      const base64Image =
        req.file.buffer.toString('base64');
      const response = await ai.models.generateContent({
        model,
        contents: [
          {text: prompt, type: 'text'},
          {
            inlineData: {
              data: base64Image,
              mimeType: req.file.mimetype,
            },
          },
        ],
      });

      res.status(200).json({result: response.text});
    } catch (error) {
      res.status(500).json({error: error.message});
    }
  },
);

app.post(
  '/generate-from-document',
  upload.single('document'),
  async (req, res) => {
    try {
      const {prompt} = req.body;
      const base64Document =
        req.file.buffer.toString('base64');
      const response = await ai.models.generateContent({
        model,
        contents: [
          {text: prompt, type: 'text'},
          {
            inlineData: {
              data: base64Document,
              mimeType: req.file.mimetype,
            },
          },
        ],
      });

      res.status(200).json({result: response.text});
    } catch (error) {
      res.status(500).json({error: error.message});
    }
  },
);

app.post(
  '/generate-from-audio',
  upload.single('audio'),
  async (req, res) => {
    try {
      const {prompt} = req.body;
      const base64Audio =
        req.file.buffer.toString('base64');
      const response = await ai.models.generateContent({
        model,
        contents: [
          {text: prompt, type: 'text'},
          {
            inlineData: {
              data: base64Audio,
              mimeType: req.file.mimetype,
            },
          },
        ],
      });

      res.status(200).json({result: response.text});
    } catch (error) {
      res.status(500).json({error: error.message});
    }
  },
);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
// The client gets the API key from the environment variable `GEMINI_API_KEY`.

// async function main() {
//   const response = await ai.models.generateContent({
//     model: 'gemini-3-flash-preview',
//     contents: 'Is our sun always moving in space?',
//   });
//   console.log(response.text);
// }

// main();
