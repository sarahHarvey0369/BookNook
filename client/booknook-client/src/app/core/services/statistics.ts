import { ReadingStatistics } from './../models/statistics.model';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Auth } from './auth';
import { environment } from '../../../environments/environment';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ApiState } from '../models/api-state.models';

@Service()
export class Statistics {
    private readonly http = inject(HttpClient);
    private readonly auth = inject(Auth);
    private readonly apiUrl = `${environment.apiUrls.statistics}/api/statistics`;

    private readonly initialStatistics: ReadingStatistics = {
        totalBooks: 0,
        wantToRead: 0,
        currentlyReading: 0,
        read: 0,
        onHold: 0,
        totalPagesRead: 0,
        booksFinishedThisYear: 0,
    };

    readonly statisticsState = toSignal(
        toObservable(this.auth.currentUser).pipe(
            switchMap(user => {
                if (!user) {
                    return of<ApiState<'statistics', ReadingStatistics>>({
                        status: 'success',
                        statistics: this.initialStatistics
                    });
                }
                return this.http.get<ReadingStatistics>(this.apiUrl).pipe(
                    map((statistics): ApiState<'statistics', ReadingStatistics> => ({
                        status: 'success',
                        statistics
                    })),
                    startWith<ApiState<'statistics', ReadingStatistics>>({ status: 'loading' }),
                    catchError(() =>
                        of<ApiState<'statistics', ReadingStatistics>>({
                            status: 'error',
                            message: 'Unable to load you reading statistics. Please try again.'
                        })
                    )
                );
            })
        ),
        { initialValue: { status: 'loading' } as ApiState<'statistics', ReadingStatistics> }
    );
}
