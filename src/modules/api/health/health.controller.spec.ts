import { HealthController } from './health.controller';
import { HealthCheckService, TypeOrmHealthIndicator, DiskHealthIndicator } from '@nestjs/terminus';
import { sendSlackNotification } from '../../../common/helpers/slack-notifier';

jest.mock('../../../common/helpers/slack-notifier');

describe('HealthController', () => {
  let controller: HealthController;
  let mockHealth: Partial<HealthCheckService>;
  let mockDb: Partial<TypeOrmHealthIndicator>;
  let mockDisk: Partial<DiskHealthIndicator>;

  beforeEach(() => {
    mockHealth = {
      check: jest.fn(),
    };
    mockDb = {
      pingCheck: jest.fn().mockImplementation((key) => ({ [key]: { status: 'up' } })),
    };
    mockDisk = {
      checkStorage: jest.fn().mockImplementation((key) => ({ [key]: { status: 'up' } })),
    };

    controller = new HealthController(
      mockHealth as HealthCheckService,
      mockDb as TypeOrmHealthIndicator,
      mockDisk as DiskHealthIndicator,
    );
    jest.clearAllMocks();
  });

  it('should return health check result if all indicators succeed', async () => {
    const mockCheckResult = { status: 'ok', info: {}, error: {}, details: {} };
    (mockHealth.check as jest.Mock).mockResolvedValue(mockCheckResult);

    const result = await controller.check();
    expect(result).toBe(mockCheckResult);
    expect(sendSlackNotification).not.toHaveBeenCalled();
  });

  it('should notify Slack and rethrow if health check fails', async () => {
    const error = new Error('Database is down');
    (mockHealth.check as jest.Mock).mockRejectedValue(error);

    await expect(controller.check()).rejects.toThrow('Database is down');
    expect(sendSlackNotification).toHaveBeenCalledWith(
      expect.stringContaining('Health Check falló'),
      expect.any(Object),
    );
  });
});
