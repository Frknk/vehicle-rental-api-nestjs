import { DiskSpaceInterceptor } from './disk-space.interceptor';
import { ExecutionContext, ServiceUnavailableException } from '@nestjs/common';
import * as fsPromises from 'node:fs/promises';
import { of } from 'rxjs';

jest.mock('node:fs/promises');

describe('DiskSpaceInterceptor', () => {
  let interceptor: DiskSpaceInterceptor;

  beforeEach(() => {
    interceptor = new DiskSpaceInterceptor();
    jest.clearAllMocks();
  });

  it('should allow request if disk space is sufficient', async () => {
    // Mock statfs returning ample space (e.g., 500MB free)
    (fsPromises.statfs as jest.Mock).mockResolvedValue({
      bavail: BigInt(500 * 1024 * 1024),
      bsize: BigInt(1),
    });

    const context = {} as ExecutionContext;
    const next = {
      handle: () => of('success'),
    };

    const result$ = await interceptor.intercept(context, next as any);
    const result = await result$.toPromise();

    expect(result).toBe('success');
  });

  it('should throw ServiceUnavailableException if disk space is below 100MB', async () => {
    // Mock statfs returning low space (e.g., 50MB free)
    (fsPromises.statfs as jest.Mock).mockResolvedValue({
      bavail: BigInt(50 * 1024 * 1024),
      bsize: BigInt(1),
    });

    const context = {} as ExecutionContext;
    const next = {
      handle: () => of('success'),
    };

    await expect(interceptor.intercept(context, next as any)).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
