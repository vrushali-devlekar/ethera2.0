const { PromptTemplate } = require('@langchain/core/prompts');
const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { ChatMistralAI } = require('@langchain/mistralai');
const { ChatCohere } = require('@langchain/cohere');
const { redactText } = require('../utils/logRedactor');

const PROVIDER_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 15000);

const PROVIDERS = [
  { name: 'gemini', envKey: 'GEMINI_API_KEY' },
  { name: 'mistral', envKey: 'MISTRAL_API_KEY' },
  { name: 'cohere', envKey: 'COHERE_API_KEY' },
];

const ERROR_LINE_PATTERN =
  /Error|ERR!|Exception|Failed|exit code|SyntaxError|ModuleNotFound/i;

const stripAnsi = (str) =>
  String(str || '').replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');

const buildRelevantLogWindow = (rawLogs, secrets = []) => {
  const lines = (Array.isArray(rawLogs) ? rawLogs : String(rawLogs || '').split(/\r?\n/))
    .map((line) => redactText(stripAnsi(line), secrets))
    .filter((line) => line.trim() !== '');

  if (lines.length <= 200) {
    return lines.join('\n');
  }

  const tailStart = lines.length - 200;
  const errorLines = [];
  for (let i = 0; i < tailStart; i += 1) {
    if (ERROR_LINE_PATTERN.test(lines[i])) {
      errorLines.push(lines[i]);
    }
  }

  const combined = [...errorLines.slice(-40), ...lines.slice(tailStart)];
  return combined.join('\n');
};

const withTimeout = (promise, timeoutMs, providerName) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${providerName} timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });

const normalizeContent = (content) => {
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (typeof part?.text === 'string') return part.text;
        if (typeof part?.content === 'string') return part.content;
        return '';
      })
      .join('\n')
      .trim();
  }
  return String(content || '').trim();
};

const parseStrictJson = (raw) => {
  let text = normalizeContent(raw);
  if (text.startsWith('```json')) {
    text = text.replace(/^```json/i, '').replace(/```$/i, '').trim();
  } else if (text.startsWith('```')) {
    text = text.replace(/^```/i, '').replace(/```$/i, '').trim();
  }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }
  return JSON.parse(text);
};

const createProviderModel = (providerName, apiKey) => {
  switch (providerName) {
    case 'gemini':
      return new ChatGoogleGenerativeAI({
        apiKey,
        model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        temperature: 0.1,
      });
    case 'mistral':
      return new ChatMistralAI({
        apiKey,
        model: process.env.MISTRAL_MODEL || 'mistral-large-latest',
        temperature: 0.1,
      });
    case 'cohere':
      return new ChatCohere({
        apiKey,
        model: process.env.COHERE_MODEL || 'command-a-03-2025',
        temperature: 0.1,
      });
    default:
      return null;
  }
};

const PROMPT = PromptTemplate.fromTemplate(`You are a senior DevOps engineer analyzing a deployment/build log for Ethera 2.0.
Analyze the sanitized logs below and respond with ONLY a valid JSON object (no markdown fences, no extra text) matching this exact schema:
{{
  "summary": "1-line plain-English explanation of why the build/deploy failed",
  "rootCause": "Exact file, package, line, or command that triggered the error",
  "fixSteps": ["Concrete step 1", "Concrete step 2"],
  "suggestedCommand": "Single shell command or config change, or null if not applicable",
  "confidence": "high" | "medium" | "low"
}}

Deployment Logs:
{logs}`);

class AIUnavailableError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'AIUnavailableError';
    this.statusCode = 503;
    this.details = details;
  }
}

const analyzeBuildLogs = async (rawLogs, secrets = []) => {
  const logsWindow = buildRelevantLogWindow(rawLogs, secrets);
  if (!logsWindow.trim()) {
    throw new AIUnavailableError('AI analysis unavailable', [
      { provider: 'none', reason: 'No log lines available to analyze' },
    ]);
  }

  const failures = [];

  for (const { name, envKey } of PROVIDERS) {
    const rawKey = String(process.env[envKey] || '').trim();
    if (!rawKey) {
      failures.push({ provider: name, reason: `${envKey} is not configured` });
      continue;
    }

    const keys = rawKey
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    for (const apiKey of keys) {
      try {
        const model = createProviderModel(name, apiKey);
        const chain = PROMPT.pipe(model);
        const response = await withTimeout(
          chain.invoke({ logs: logsWindow }),
          PROVIDER_TIMEOUT_MS,
          name
        );

        const parsed = parseStrictJson(response?.content);
        const confidence = ['high', 'medium', 'low'].includes(
          String(parsed.confidence || '').toLowerCase()
        )
          ? String(parsed.confidence).toLowerCase()
          : 'medium';

        const result = {
          summary: String(parsed.summary || 'Build or deployment failed.').trim(),
          rootCause: String(parsed.rootCause || 'See deployment logs for details.').trim(),
          fixSteps: Array.isArray(parsed.fixSteps)
            ? parsed.fixSteps.slice(0, 4).map((s) => String(s))
            : ['Review the error output above and verify dependencies and environment variables.'],
          suggestedCommand:
            parsed.suggestedCommand && String(parsed.suggestedCommand).trim() !== 'null'
              ? String(parsed.suggestedCommand).trim()
              : null,
          confidence,
          provider: name,
        };

        console.log(`[aiLogAnalyzer] Analysis succeeded via provider: ${name}`);
        return result;
      } catch (err) {
        console.warn(`[aiLogAnalyzer] Provider ${name} failed: ${err.message}`);
        failures.push({ provider: name, reason: err.message });
      }
    }
  }

  throw new AIUnavailableError('AI analysis unavailable', failures);
};

module.exports = {
  analyzeBuildLogs,
  buildRelevantLogWindow,
  AIUnavailableError,
};
