// server/index.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import Groq from "groq-sdk";
import { products } from "./data/products.js";
import { extractJson } from "./utils/extractJson.js";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Groq client init
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/recommend", async (req, res) => {
  try {
    const { preference } = req.body;

    if (!preference || !preference.trim()) {
      return res.status(400).json({ message: "Preference is required" });
    }

    const prompt = `
You are a product recommendation assistant.

You must recommend products ONLY from the provided product list.
Do not invent products.
Return ONLY valid JSON.

Expected format:
{
  "recommendedIds": ["p1", "p2"],
  "reason": "Short explanation"
}

Rules:
- Recommend 1 to 3 products maximum.
- Prefer matching budget, category, and requested features.
- If no exact match exists, return the closest options.

User preference:
${preference}

Product list:
${JSON.stringify(products, null, 2)}
`;

    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const text = response.choices[0].message.content;
    const parsed = extractJson(text);

    const recommendedIds = Array.isArray(parsed.recommendedIds)
      ? parsed.recommendedIds
      : [];

    const recommendedProducts = products.filter((product) =>
      recommendedIds.includes(product.id)
    );

    res.json({
      recommendedProducts,
      reason: parsed.reason || "Here are the best matching products.",
    });
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({
      message: "Failed to generate recommendations",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});