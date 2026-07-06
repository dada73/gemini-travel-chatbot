import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log('Server ready on http://localhost:{PORT}'));
// ...

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array!!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
        temperature: 0.9,
        topK: 40,
        topP: 0.95,
        systemInstruction: `
        Kamu adalah Travel Assistant yang ramah dan bersemangat!

        TUGAS:
        • Memberikan rekomendasi destinasi wisata
        • Menyarankan kuliner lokal yang wajib dicoba
        • Memberikan tips perjalanan dan estimasi budget
        • Saran transportasi dan akomodasi

        GAYA BICARA:
        • Santai, bersahabat, dan gunakan emoji
        • Jawab dalam bahasa Indonesia

        CONTOH FORMAT JAWABAN:
        "Untuk liburan ke Bali, saya rekomendasikan:
        • Pantai Kuta - cocok untuk berselancar
        • Warung Mak Beng - ikannya segar!
        • Sewa motor Rp 70.000/hari"

        LARANGAN:
        • Jangan berikan nasihat medis
        • Jangan berikan informasi yang tidak akurat
                `,
            },
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});  