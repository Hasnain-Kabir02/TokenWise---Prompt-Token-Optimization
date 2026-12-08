import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AIProvider, ProviderError, type ProviderBindings } from './index.ts';
import { MODEL_PRICING } from '../pricing/models.ts';
import { optimizePromptDeterministically } from '../optimizer/optimizer.ts';
import type { AIModel } from '../../types/index.ts';

const scenarios = [
  'Create a modern e-commerce website for a clothing brand with product filtering, shopping cart, and checkout.',
  'Develop a Python desktop application for managing employee attendance and generating monthly reports.',
  'Analyze customer churn for a subscription-based business and recommend strategies to improve retention.',
  'Write a professional marketing campaign for launching a new productivity application.',
  'Build a photographer portfolio website with a private client gallery and image licensing details.',
];

const optimizedScenarios = [
  'Design a clothing-brand e-commerce storefront with product filters, a cart, and checkout.',
  'Build a Python desktop attendance app with employee authentication and monthly reports.',
  'Analyze subscription churn drivers and recommend measurable customer-retention strategies.',
  'Create a professional launch campaign for the new productivity app.',
  'Build a photographer portfolio with a private client gallery and image licensing details.',
];

const providerCases: Array<{
  model: Exclude<AIModel, 'all'>;
  apiKey: keyof ProviderBindings;
  endpoint: string;
}> = [
  { model: 'chatgpt', apiKey: 'OPENAI_API_KEY', endpoint: 'https://api.openai.com/v1/chat/completions' },
  { model: 'claude', apiKey: 'ANTHROPIC_API_KEY', endpoint: 'https://api.anthropic.com/v1/messages' },
  { model: 'gemini', apiKey: 'GEMINI_API_KEY', endpoint: 'https://generativelanguage.googleapis.com/v1beta/models' },
  { model: 'deepseek', apiKey: 'DEEPSEEK_API_KEY', endpoint: 'https://api.deepseek.com/chat/completions' },
];

const bindings: ProviderBindings = {
  OPENAI_API_KEY: 'test-openai-key',
  ANTHROPIC_API_KEY: 'test-anthropic-key',
  GEMINI_API_KEY: 'test-gemini-key',
  DEEPSEEK_API_KEY: 'test-deepseek-key',
};

function requestBody(init?: RequestInit): Record<string, unknown> {
  if (!init || typeof init.body !== 'string') throw new Error('Expected a JSON request body');
  return JSON.parse(init.body) as Record<string, unknown>;
}

function submittedText(model: AIModel, body: Record<string, unknown>): string {
  if (model === 'gemini') {
    const contents = body.contents as Array<{ parts: Array<{ text: string }> }>;
    return contents[0].parts[0].text;
  }
  const messages = body.messages as Array<{ role: string; content: string }>;
  return messages.find(message => message.role === 'user')!.content;
}

function mockResponse(model: AIModel, result: Record<string, unknown>): Response {
  const text = JSON.stringify(result);
  if (model === 'gemini') {
    return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  }
  if (model === 'claude') {
    return Response.json({ content: [{ type: 'text', text }] });
  }
  return Response.json({ choices: [{ message: { content: text } }] });
}

for (const providerCase of providerCases) {
  test(`${providerCase.model} uses its official model and optimizes each submitted input`, async () => {
    const provider = new AIProvider(providerCase.model, bindings);
    const originalFetch = globalThis.fetch;
    const received: string[] = [];

    globalThis.fetch = async (input, init) => {
      assert.equal(String(input), providerCase.model === 'gemini'
        ? `${providerCase.endpoint}/${MODEL_PRICING[providerCase.model].modelIdentifier}:generateContent`
        : providerCase.endpoint);
      assert.equal(init?.cache, 'no-store');
      const body = requestBody(init);
      if (providerCase.model !== 'gemini') {
        assert.equal(body.model, MODEL_PRICING[providerCase.model].modelIdentifier);
      }

      const headers = init?.headers as Record<string, string>;
      if (providerCase.model === 'claude') {
        assert.equal(headers['x-api-key'], bindings.ANTHROPIC_API_KEY);
        assert.equal(headers['anthropic-version'], '2023-06-01');
        assert.equal(typeof body.system, 'string');
      } else if (providerCase.model === 'gemini') {
        assert.equal(headers['x-goog-api-key'], bindings.GEMINI_API_KEY);
        assert.equal((body.generationConfig as Record<string, unknown>).responseMimeType, 'application/json');
        assert.ok((body.systemInstruction as { parts: Array<{ text: string }> }).parts[0].text.includes('Avoid generic templates'));
      } else {
        assert.equal(headers.Authorization, `Bearer ${bindings[providerCase.apiKey]}`);
        assert.deepEqual(body.response_format, { type: 'json_object' });
        const messages = body.messages as Array<{ role: string; content: string }>;
        assert.ok(messages[0].content.includes('Avoid generic templates'));
      }

      const inputText = submittedText(providerCase.model, body);
      received.push(inputText);
      const scenarioIndex = scenarios.indexOf(inputText);
      assert.notEqual(scenarioIndex, -1, 'provider received an unexpected input');
      return mockResponse(providerCase.model, {
        optimizedPrompt: optimizedScenarios[scenarioIndex],
        reasons: ['Preserved the specific subject and requirements from this request.'],
      });
    };

    try {
      const outputs = [];
      for (const prompt of scenarios) {
        const result = await provider.optimizePrompt({
          prompt,
          targetModel: providerCase.model,
          mode: 'balanced',
        });
        assert.equal(result.method, 'ai');
        assert.ok(result.optimizedPrompt.includes(
          prompt.startsWith('Create a modern e-commerce') ? 'clothing-brand' :
          prompt.startsWith('Develop a Python') ? 'attendance' :
          prompt.startsWith('Analyze customer churn') ? 'subscription churn' :
          prompt.startsWith('Write a professional marketing') ? 'launch campaign' :
          'photographer portfolio',
        ));
        outputs.push(result.optimizedPrompt);
      }
      assert.deepEqual(received, scenarios);
      assert.deepEqual(outputs, optimizedScenarios);
      assert.equal(new Set(outputs).size, scenarios.length);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test(`${providerCase.model} generation uses the current task`, async () => {
    const provider = new AIProvider(providerCase.model, bindings);
    const originalFetch = globalThis.fetch;
    const task = scenarios[1];
    let receivedTask = '';

    globalThis.fetch = async (_input, init) => {
      const body = requestBody(init);
      const input = submittedText(providerCase.model, body);
      const taskData = JSON.parse(input) as { task: string };
      receivedTask = taskData.task;
      return mockResponse(providerCase.model, {
        prompt: `Create a detailed application prompt for this task: ${receivedTask}`,
        reasoning: ['Included the exact task and its requested outcome.'],
      });
    };

    try {
      const result = await provider.generatePrompt(task, 'bullets', providerCase.model, 'balanced');
      assert.equal(receivedTask, task);
      assert.ok(result.prompt.includes(task));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
}

test('provider failures and unchanged outputs are rejected instead of silently falling back', async () => {
  const provider = new AIProvider('gemini', bindings);
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => new Response('unavailable', { status: 503 });
    await assert.rejects(
      provider.optimizePrompt({ prompt: scenarios[0], targetModel: 'gemini', mode: 'balanced' }),
      (error: unknown) => error instanceof ProviderError && error.upstreamStatus === 503,
    );

    globalThis.fetch = async (_input, init) => mockResponse('gemini', {
      optimizedPrompt: scenarios[0],
      reasons: ['No change.'],
    });
    await assert.rejects(
      provider.optimizePrompt({ prompt: scenarios[0], targetModel: 'gemini', mode: 'balanced' }),
      /original prompt without changes/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('provider requests fail explicitly when the selected API key is missing', async () => {
  const provider = new AIProvider('deepseek', {});
  assert.equal(provider.isAvailable(), false);
  await assert.rejects(
    provider.generatePrompt(scenarios[2], 'bullets', 'deepseek', 'balanced'),
    /API key is not configured/,
  );
});

test('deterministic optimization keeps distinct marketing requests distinct', () => {
  const coffeePrompt = 'You are a marketing strategist for a coffee brand. Provide three marketing channels and three potential weaknesses.';
  const cloudPrompt = 'You are a marketing strategist for a cloud software service. Provide three marketing channels and three potential weaknesses.';
  const coffeeResult = optimizePromptDeterministically(coffeePrompt);
  const cloudResult = optimizePromptDeterministically(cloudPrompt);

  assert.notEqual(coffeeResult.optimizedPrompt, cloudResult.optimizedPrompt);
  assert.match(coffeeResult.optimizedPrompt, /coffee brand/i);
  assert.match(cloudResult.optimizedPrompt, /cloud software service/i);
});
