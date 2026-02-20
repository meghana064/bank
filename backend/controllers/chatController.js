/**
 * Chat Controller - AI Banking Assistant
 * Uses Groq API (free, fast, reliable) - fallback to Hugging Face
 */
import axios from 'axios';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant';
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL = process.env.HF_CHAT_MODEL || 'TinyLlama/TinyLlama-1.1B-Chat-v1.0';
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;
const TIMEOUT_MS = 30000;
const SYSTEM_PROMPT =
  'You are a helpful banking assistant. Answer clearly, professionally, and concisely.';

/**
 * Groq API - OpenAI compatible, free and fast
 */
async function chatWithGroq(userMessage) {
  const { data } = await axios.post(
    GROQ_API_URL,
    {
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 256,
      temperature: 0.7,
    },
    {
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: TIMEOUT_MS,
    }
  );
  const reply = data?.choices?.[0]?.message?.content?.trim();
  return reply || '';
}

/**
 * Hugging Face API - fallback
 */
function buildHFPrompt(userMessage) {
  const model = process.env.HF_CHAT_MODEL || '';
  if (model.includes('TinyLlama')) {
    return `<|system|>
${SYSTEM_PROMPT}</s>
<|user|>
${userMessage}</s>
<|assistant|>
`;
  }
  return `${SYSTEM_PROMPT}\n\nUser: ${userMessage}\n\nAssistant:`;
}

async function chatWithHF(userMessage) {
  const inputs = buildHFPrompt(userMessage);
  const { data } = await axios.post(
    HF_API_URL,
    {
      inputs,
      parameters: { max_new_tokens: 256, return_full_text: false, temperature: 0.7 },
    },
    {
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: TIMEOUT_MS,
    }
  );
  if (Array.isArray(data) && data[0]?.generated_text) return String(data[0].generated_text).trim();
  if (data?.generated_text) return String(data.generated_text).trim();
  return typeof data === 'string' ? data.trim() : '';
}

/**
 * POST /api/chat - Send message to AI assistant
 */
export async function chat(req, res) {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const trimmed = message.trim();
    if (!trimmed) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    if (trimmed.length > 500) {
      return res.status(400).json({ message: 'Message must not exceed 500 characters.' });
    }

    if (!GROQ_API_KEY && !HF_API_KEY) {
      console.error('No AI API key: set GROQ_API_KEY or HF_API_KEY in .env');
      return res.status(503).json({
        message: 'AI service not configured. Add GROQ_API_KEY to .env (free at console.groq.com)',
      });
    }

    let reply = '';

    if (GROQ_API_KEY) {
      try {
        reply = await chatWithGroq(trimmed);
      } catch (err) {
        console.error('Groq API error:', err.response?.status, err.response?.data);
        if (HF_API_KEY) {
          try {
            reply = await chatWithHF(trimmed);
          } catch (hfErr) {
            console.error('HF fallback error:', hfErr.message);
            return res.status(503).json({
              message: err.response?.data?.error?.message || 'AI service temporarily unavailable. Please try again.',
            });
          }
        } else {
          return res.status(503).json({
            message: err.response?.data?.error?.message || 'AI service temporarily unavailable. Please try again.',
          });
        }
      }
    } else {
      try {
        reply = await chatWithHF(trimmed);
      } catch (err) {
        console.error('HF API error:', err.response?.status, err.response?.data);
        return res.status(503).json({
          message: err.response?.data?.error?.message || 'AI service temporarily unavailable. Please try again.',
        });
      }
    }

    if (!reply) {
      reply = 'I apologize, but I could not generate a response. Please try again.';
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('Chat controller error:', err);
    return res.status(500).json({
      message: 'AI service temporarily unavailable. Please try again.',
    });
  }
}
