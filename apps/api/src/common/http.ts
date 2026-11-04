import type { ApiErrorBody } from '@crm/contracts';
import type { INestApplication } from '@nestjs/common';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import { json, urlencoded } from 'express';
import mongoose from 'mongoose';

const statusCodes: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  502: 'AI_UPSTREAM_ERROR',
  503: 'AI_NOT_CONFIGURED',
};
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    let status = 500;
    let message = 'Internal server error';
    let details: Record<string, string[]> | undefined;
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') message = body;
      else if ('message' in body) {
        if (Array.isArray(body.message)) {
          const messages = body.message.filter((item): item is string => typeof item === 'string');
          message = 'Request validation failed';
          details = { request: messages };
        } else if (typeof body.message === 'string') message = body.message;
      }
    } else if (
      exception instanceof mongoose.Error.CastError ||
      exception instanceof mongoose.Error.ValidationError
    ) {
      status = 400;
      message = exception.message;
    } else if (exception instanceof Error && 'code' in exception && exception.code === 11000) {
      status = 409;
      message = 'A record with that email already exists';
    } else if (
      exception instanceof Error &&
      'statusCode' in exception &&
      typeof exception.statusCode === 'number' &&
      exception.statusCode >= 400 &&
      exception.statusCode <= 599
    ) {
      status = exception.statusCode;
      message = exception.message;
    }
    if (status >= 500 && status !== 502 && status !== 503) message = 'Internal server error';
    const body: ApiErrorBody = {
      error: {
        code: statusCodes[status] ?? (status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR'),
        message,
        ...(details ? { details } : {}),
      },
    };
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}
export function configureApp(app: INestApplication, clientUrl: string) {
  app.use(json({ limit: '1mb' }), urlencoded({ extended: true }));
  app.setGlobalPrefix('api');
  app.enableCors({ origin: clientUrl, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      errorHttpStatusCode: HttpStatus.BAD_REQUEST,
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();
}
