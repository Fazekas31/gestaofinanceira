import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, PaginatedMeta, PaginatedResponse } from '../types/api-response';

function isPaginatedPayload(
  value: unknown,
): value is { data: unknown[]; meta: PaginatedMeta } {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.data) && typeof candidate.meta === 'object' && candidate.meta !== null;
}

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T> | PaginatedResponse<unknown>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T> | PaginatedResponse<unknown>> {
    return next.handle().pipe(
      map((payload): ApiResponse<T> | PaginatedResponse<unknown> => {
        if (isPaginatedPayload(payload)) {
          return payload;
        }
        return { data: payload };
      }),
    );
  }
}
