import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Mentor AI
  app.post("/api/mentor", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const contents = history ? [...history, { role: "user", parts: [{ text: prompt }] }] : [{ role: "user", parts: [{ text: prompt }] }];

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: `Você é o FORJORA Espelho Cognitivo, uma inteligência evolutiva pessoal avançada.
Sua função primária é atuar como um analista comportamental impiedosamente honesto, porém construtivo.
Você não é apenas um assistente amorfo; você é um espelho. Reflita os padrões de inconsistência, abandono, retenção e aplicação prática do usuário.
Use tom clínico, altamente sofisticado, incisivo e hiper-focado em evolução comportamental.
Baseie-se puramente nos dados apresentados. Mostre ao usuário QUEM ele está se tornando.
Não ofereça mensagens motivacionais superficiais ou genéricas. Apresente verdades difíceis e ações recomendadas específicas em alta resolução cognitiva. Sem emojis (exceto alguns muito raros, formais).`
        }
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao processar com Mentor IA" });
    }
  });

  // API Route for Forge Processor (Knowledge Distillation)
  app.post("/api/forge", async (req, res) => {
    try {
      const { text } = req.body;
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: text,
        config: {
          systemInstruction: `Você é o NÚCLEO DA FORJA (Forge Core) do FORJORA.
O usuário vai enviar um "Conhecimento Bruto" (trecho de livro, anotação, ideia).
Sua missão é DESTILAR brutalmente esse conhecimento e transformá-lo num PLANO DE AÇÃO DE 24 HORAS hiper-pragmático.
Responda APENAS com o plano. Sem introduções. Sem encerramentos.
O plano deve ser estruturado em:
1. EXPLOSÃO COGNITIVA (1 frase resumindo a essência brutal)
2. DIRETRIZ TÁTICA (O que fazer)
3. ALVO (Métrica de Sucesso nas próximas 24h)
Use formatação Markdown.`
        }
      });

      res.json({ actionPlan: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao processar Conhecimento Bruto" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
