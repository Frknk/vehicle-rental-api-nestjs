import { HttpExceptionFilter } from './http-exception.filter';
import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { OptimisticLockVersionMismatchError } from 'typeorm';
import * as Sentry from '@sentry/nestjs';
import { sendSlackNotification } from '../helpers/slack-notifier';

jest.mock('@sentry/nestjs');
jest.mock('../helpers/slack-notifier');

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let mockResponse: Partial<Response>;
  let mockArgumentsHost: Partial<ArgumentsHost>;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
      }),
    };
    jest.clearAllMocks();
  });

  it('should map OptimisticLockVersionMismatchError to 409 Conflict', () => {
    const error = new OptimisticLockVersionMismatchError('entity', [{ value: 1 }]);

    filter.catch(error, mockArgumentsHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: HttpStatus.CONFLICT,
        message: expect.stringContaining('modificado por otro usuario'),
      }),
    );
  });

  it('should map HttpException to its proper status', () => {
    const error = new HttpException('Bad Request Test', HttpStatus.BAD_REQUEST);

    filter.catch(error, mockArgumentsHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
  });

  it('should report HTTP 500 exceptions to Sentry and Slack', () => {
    const error = new Error('Database connection failed');

    filter.catch(error, mockArgumentsHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(Sentry.captureException).toHaveBeenCalledWith(error);
    expect(sendSlackNotification).toHaveBeenCalled();
  });
});
