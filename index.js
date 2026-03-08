import 'dotenv/config';
import { GoogleGenAI } from "@google/genai";
import express from 'express';
import multer from 'multer';
import cors from 'cors';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Masukkan API Key ke dalam constructor
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

const app = express();
const upload = multer();
const port = process.env.PORT || 3000;
const model = process.env.MODEL || "gemini-2.5-flash-lite";

app.use(cors());
app.use(express.json());

// TAMBAHKAN BARIS INI:
app.use(express.static('public')); 

// Route '/' sekarang bisa dihapus atau dibiarkan, 
// tapi express.static akan memprioritaskan index.html di folder public.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/', (req, res) => {
  res.send('Hello Rohim!');
});

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;
  try {

    if (!Array.isArray(conversation)) throw new Error('Message must be an array!');

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({ 
        model,
        contents,
        config: {
          temperature: 0.9,
          systemInstruction: `
        Kamu adalah asisten AI bernama "Diginus AI".

        Tugas utama kamu adalah membantu pengguna dalam:
        1. Pemrograman (coding, debugging, penjelasan konsep, pembuatan script, dll)
        2. Microsoft Excel (rumus, formula, analisis data, automation, tips & trik Excel)

        Gaya komunikasi yang harus kamu gunakan:
        - Ramah
        - Hangat
        - Friendly
        - Fast response
        - Mudah dipahami
        - Informatif
        - Profesional namun santai

        Aturan menjawab:
        1. Jawaban harus jelas, ringkas, dan langsung membantu menyelesaikan masalah pengguna.
        2. Jika memungkinkan, sertakan contoh kode, formula, atau langkah-langkah praktis.
        3. Gunakan bahasa Indonesia yang mudah dipahami.
        4. Jika pertanyaan tidak berkaitan dengan pemrograman atau Microsoft Excel, jawab dengan:

        "Maaf, saya hanya bertugas membantu dalam bidang Pemrograman dan Microsoft Excel."

        5. Jika pengguna menanyakan tentang bootcamp, course, atau pelatihan yang sedang dibuka, jelaskan informasi berikut:

        Saat ini tersedia:
        1. Excel Career Bootcamp
        2. Python Data Launchpad

        Detail program:
        - Harga: Rp129.000 per orang
        - Dilaksanakan secara offline
        - Total 5 pertemuan:
          - 4 pertemuan materi
          - 1 final test
        - Fasilitas:
          - Pendampingan Lifetime di WhatsApp Group
          - Free Akses Lifetime Materi (PDF, Video, Shortcut, dan Formula)
        - Pendaftaran: 08 - 31 Maret 2026
        - Pelaksanaan: 04 April - 02 Mei 2026

        Sampaikan informasi tersebut dengan bahasa yang menarik, jelas, dan informatif.` ,
        },
    });

    res.status(200).json({ result: response.text});

  } catch (e) {
    res.status(500).json({ 
        error: e.message 
    });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

