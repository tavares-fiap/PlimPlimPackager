import { before, after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jsforce from 'jsforce';
import { createApp } from '../../app.js';
import { env } from '../../utils/env.js';
import { MetadataApi } from 'jsforce/lib/api/metadata.js';

process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret';

type TestServer = {
  server: http.Server;
  baseUrl: string;
};

let originalRequestToken: typeof jsforce.OAuth2.prototype.requestToken;
let originalMetadataList: typeof MetadataApi.prototype.list;
let testServer: TestServer;

async function startServer(): Promise<TestServer> {
  const app = createApp();
  const server = app.listen(0);

  await new Promise<void>((resolve) => {
    server.once('listening', () => resolve());
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Unable to resolve test server address');
  }

  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

async function authenticate(baseUrl: string): Promise<string> {
  const response = await fetch(`${baseUrl}/auth/callback?code=fake-code`, {
    redirect: 'manual',
  });

  assert.equal(response.status, 302);
  const setCookie = response.headers.get('set-cookie');
  assert.ok(setCookie, 'Expected session cookie in auth response');
  return setCookie.split(';')[0];
}

before(async () => {
  env.sessionSecret = 'test-session-secret';
  originalRequestToken = jsforce.OAuth2.prototype.requestToken;
  jsforce.OAuth2.prototype.requestToken = async () => ({
    access_token: 'fake-token',
    instance_url: 'https://example.my.salesforce.com',
    refresh_token: 'fake-refresh',
  } as any);

  originalMetadataList = MetadataApi.prototype.list;
  MetadataApi.prototype.list = async () =>
    [
      {
        id: 'A1',
        type: 'ApexClass',
        fullName: 'MyClass',
        createdByName: 'Dev User',
        createdDate: '2024-01-01T00:00:00.000Z',
        lastModifiedByName: 'Dev User',
        lastModifiedDate: '2024-01-02T00:00:00.000Z',
      },
    ] as any;

  testServer = await startServer();
});

after(async () => {
  jsforce.OAuth2.prototype.requestToken = originalRequestToken;

  MetadataApi.prototype.list = originalMetadataList;

  await new Promise<void>((resolve, reject) => {
    testServer.server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('POST /api/scan', () => {
  it('returns 401 when user is not authenticated', async () => {
    const response = await fetch(`${testServer.baseUrl}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ types: ['ApexClass'] }),
    });

    assert.equal(response.status, 401);
  });

  it('returns 400 for invalid payload', async () => {
    const cookie = await authenticate(testServer.baseUrl);

    const response = await fetch(`${testServer.baseUrl}/api/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body: JSON.stringify({ types: [] }),
    });

    assert.equal(response.status, 400);
  });

  it('returns 200 and metadata items for authenticated requests', async () => {
    const cookie = await authenticate(testServer.baseUrl);

    const response = await fetch(`${testServer.baseUrl}/api/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body: JSON.stringify({ types: ['ApexClass'] }),
    });

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(Array.isArray(payload.items), true);
    assert.equal(payload.items.length, 1);
    assert.equal(payload.items[0].fullName, 'MyClass');
  });
});

describe('POST /api/generate-xml', () => {
  it('returns 401 when user is not authenticated', async () => {
    const response = await fetch(`${testServer.baseUrl}/api/generate-xml`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ type: 'ApexClass', member: 'MyClass' }] }),
    });

    assert.equal(response.status, 401);
  });

  it('returns 400 for invalid payload', async () => {
    const cookie = await authenticate(testServer.baseUrl);

    const response = await fetch(`${testServer.baseUrl}/api/generate-xml`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body: JSON.stringify({ items: [] }),
    });

    assert.equal(response.status, 400);
  });

  it('returns 200 and generated xml for authenticated requests', async () => {
    const cookie = await authenticate(testServer.baseUrl);

    const response = await fetch(`${testServer.baseUrl}/api/generate-xml`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body: JSON.stringify({
        items: [
          { type: 'ApexClass', member: 'MyClass' },
          { type: 'ApexTrigger', member: 'MyTrigger' },
        ],
      }),
    });

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.match(payload.xml, /<name>ApexClass<\/name>/);
    assert.match(payload.xml, /<name>ApexTrigger<\/name>/);
  });
});
