import supertest from 'supertest';
import { createApp } from '../app';

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await supertest(createApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
