import { TimeoutInterceptor } from './timeout.interceptor';
import { ExecutionContext, RequestTimeoutException } from '@nestjs/common';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';

describe('TimeoutInterceptor', () => {
  let interceptor: TimeoutInterceptor;

  beforeEach(() => {
    interceptor = new TimeoutInterceptor();
  });

  it('should allow request if it finishes before timeout', async () => {
    const context = {} as ExecutionContext;
    const next = {
      handle: () => of('success').pipe(delay(10)),
    };

    const result$ = interceptor.intercept(context, next);
    const result = await result$.toPromise();

    expect(result).toBe('success');
  });

  it('should throw RequestTimeoutException if request times out', async () => {
    jest.useFakeTimers();

    const context = {} as ExecutionContext;
    const next = {
      handle: () => of('success').pipe(delay(35000)),
    };

    const promise = interceptor.intercept(context, next).toPromise();

    jest.advanceTimersByTime(35000);

    await expect(promise).rejects.toThrow(RequestTimeoutException);

    jest.useRealTimers();
  });
});
