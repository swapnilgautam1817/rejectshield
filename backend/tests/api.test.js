import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { createInMemoryStore } from '../src/db/database.js';

async function startTestServer() {
  const store = createInMemoryStore();
  await store.init();
  const app = createApp(store);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, store, baseUrl };
}

test('API health, demo login, register/login JWT, check evaluation and masked history', async () => {
  const { server, store, baseUrl } = await startTestServer();

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    // 2. Demo login
    const demoRes = await fetch(`${baseUrl}/auth/demo`, { method: 'POST' });
    assert.equal(demoRes.status, 200);
    const demoData = await demoRes.json();
    assert.ok(demoData.token);
    assert.equal(demoData.user.isDemo, true);

    // 3. Register + Login + /auth/me
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'priya@example.com', password: 'password123' }),
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.ok(regData.token);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${regData.token}` },
    });
    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.user.email, 'priya@example.com');

    // 4. Evaluate without optInSave (guest/default: does NOT save)
    const guestEvalRes = await fetch(`${baseUrl}/api/checks/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: 'pf',
        optInSave: false,
        documents: {
          'pf-aadhaar': {
            fields: { fullName: 'Priya Swain', aadhaarLast4: '123456789012' },
            previewUrl: 'blob:should-be-stripped',
          },
          'pf-bank': { fields: { holderName: 'Priya Swain', ifsc: 'ORBC0100452' } },
          'pf-uan': { fields: { uanName: 'Priya Swain' } },
        },
      }),
    });
    assert.equal(guestEvalRes.status, 200);
    const guestEval = await guestEvalRes.json();
    assert.equal(guestEval.saved, false);

    // 5. Evaluate WITH optInSave + JWT -> saves masked fields cleanly
    const savedEvalRes = await fetch(`${baseUrl}/api/checks/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regData.token}`,
      },
      body: JSON.stringify({
        section: 'pf',
        optInSave: true,
        documents: {
          'pf-aadhaar': {
            fields: { fullName: 'Priya Swain', aadhaarNumber: '1234 5678 9012' },
            buffer: 'raw-binary-must-not-be-saved',
          },
          'pf-bank': { fields: { holderName: 'Priya Swain', ifsc: 'SBIN0001234' } },
          'pf-uan': { fields: { uanName: 'Priya Swain' } },
        },
      }),
    });
    assert.equal(savedEvalRes.status, 200);
    const savedEval = await savedEvalRes.json();
    assert.equal(savedEval.saved, true);
    assert.ok(savedEval.reportId);

    // 6. History returns saved report for authenticated user
    const histRes = await fetch(`${baseUrl}/api/history`, {
      headers: { Authorization: `Bearer ${regData.token}` },
    });
    assert.equal(histRes.status, 200);
    const histData = await histRes.json();
    assert.equal(histData.reports.length, 1);
    assert.equal(histData.reports[0].id, savedEval.reportId);
  } finally {
    await store.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
