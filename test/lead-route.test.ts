/**
 * Кривой телефон в форме заявки не должен отклонять весь лид — ситуация
 * клиента ценнее валидного номера. Раньше `app/api/lead/route.ts:151-161`
 * отвечал 400 и терял всю заявку целиком при непустом, но нераспознанном
 * телефоне.
 */

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/lead/route';

function isolate(t: TestContext) {
  t.mock.method(console, 'error', () => {});
  process.env.TELEGRAM_BOT_TOKEN = 'example-bot-token-value';
  process.env.TELEGRAM_CHAT_ID = '-100123';
  delete process.env.ANTHROPIC_API_KEY;
  return t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true, result: { message_id: 1 } }));
}

function makeRequest(body: Record<string, unknown>, ip = '203.0.113.5'): NextRequest {
  return new NextRequest('https://example.test/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });
}

function sendMessageBodies(fetched: ReturnType<TestContext['mock']['method']>) {
  return fetched.mock.calls
    .filter((c) => String(c.arguments[0]).endsWith('/sendMessage'))
    .map((c) => JSON.parse(String((c.arguments[1] as RequestInit)?.body ?? '{}')));
}

test('кривой телефон не отклоняет заявку — принимается, помечается ошибкой в сообщении группе', async (t) => {
  const fetched = isolate(t);

  const res = await POST(makeRequest({ situation: 'арестовали счёт, помогите разобраться', phone: '12' }));

  assert.equal(res.status, 200, 'заявка должна приниматься, а не отклоняться из-за телефона');
  const data = await res.json();
  assert.equal(data.ok, true);

  const bodies = sendMessageBodies(fetched);
  assert.equal(bodies.length, 1, 'заявка должна уйти ровно одним сообщением в группу');
  const text = String(bodies[0].text);
  assert.match(text, /арестовали счёт, помогите разобраться/u, 'текст ситуации должен дойти до команды');
  assert.match(text, /Телефон введён с ошибкой: 12/u, 'должна быть пометка о нераспознанном телефоне');
});
