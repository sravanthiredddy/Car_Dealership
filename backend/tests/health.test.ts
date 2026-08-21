// backend/tests/health.test.ts
import { getSystemStatus } from '../src/health';

describe('Health Check', () => {
  it('should return the application status', () => {
    const status = getSystemStatus();
    expect(status).toEqual({
      status: 'healthy',
      uptime: expect.any(Number)
    });
  });
});