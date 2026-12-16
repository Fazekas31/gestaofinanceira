import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../types/api-response';

interface NormalizedError {
  statusCode: number;
  message: string | string[];
  error: string;
}

function isObjectWithMessage(
  value: unknown,
): value is { message?: string | string[]; error?: string } {
  return typeof value === 'object' && value !== null;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const normalized = this.normalizeException(exception);

    if (normalized.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const trace = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(
        `Unhandled error on ${request.method} ${request.url}`,
        trace,
      );
    }

    const body: ApiErrorResponse = {
      statusCode: normalized.statusCode,
      message: normalized.message,
      error: normalized.error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(normalized.statusCode).json(body);
  }

  private normalizeException(exception: unknown): NormalizedError {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const rawResponse = exception.getResponse();

      if (typeof rawResponse === 'string') {
        return {
          statusCode,
          message: rawResponse,
          error: exception.name,
        };
      }

      if (isObjectWithMessage(rawResponse)) {
        return {
          statusCode,
          message: rawResponse.message ?? exception.message,
          error: rawResponse.error ?? exception.name,
        };
      }

      return {
        statusCode,
        message: exception.message,
        error: exception.name,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.normalizePrismaError(exception);
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Erro interno no servidor.',
      error: 'Internal Server Error',
    };
  }

  private normalizePrismaError(
    exception: Prisma.PrismaClientKnownRequestError,
  ): NormalizedError {
    switch (exception.code) {
      case 'P2002':
        return {
          statusCode: HttpStatus.CONFLICT,
          message: 'Registro duplicado.',
          error: 'Conflict',
        };
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Registro não encontrado.',
          error: 'Not Found',
        };
      case 'P2003':
        return {
          statusCode: HttpStatus.CONFLICT,
          message: 'Operação bloqueada por vínculo com outros registros.',
          error: 'Conflict',
        };
      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Erro de persistência no banco de dados.',
          error: 'Internal Server Error',
        };
    }
  }
}
