import { Observable, catchError, map, of, startWith } from 'rxjs';

import { ApiState, ApiSuccess } from '../models/api-state.models';

export function toApiState<K extends string, T>(
    request: Observable<T>,
    key: K,
    errorMessage: string
): Observable<ApiState<K, T>> {
    return request.pipe(
        map((data): ApiState<K, T> => ({
            status: 'success',
            [key]: data
        } as ApiSuccess<K, T>)),
        startWith<ApiState<K, T>>({
            status: 'loading'
        }),
        catchError(() =>
            of<ApiState<K, T>>({
                status: 'error',
                message: errorMessage
            })
        )
    );
}