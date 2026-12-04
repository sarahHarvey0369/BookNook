import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, of, startWith, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiState } from '../models/api-state.models';
import { ReadingStatistics } from '../models/statistics.model';
import { toApiState } from '../utils/api-state';
import { Auth } from './auth';
import { Library } from './library';

@Service()
export class Statistics {
    private readonly http = inject(HttpClient);
    private readonly auth = inject(Auth);
    private readonly library = inject(Library);
    private readonly apiUrl = `${environment.apiUrls.statistics}/api/statistics`;

    private readonly initialStatistics: ReadingStatistics = {
        totalBooks: 0,
        wantToRead: 0,
        currentlyReading: 0,
        read: 0,
        onHold: 0,
        totalPagesRead: 0,
        booksFinishedThisYear: 0
    };

    readonly statisticsState = toSignal(
        combineLatest([
            toObservable(this.auth.currentUser),
            this.library.refresh$.pipe(startWith(undefined))
        ]).pipe(
            switchMap(([user]) => {
                if (!user) {
                    return of<ApiState<'statistics', ReadingStatistics>>({
                        status: 'success',
                        statistics: this.initialStatistics
                    });
                }
                return toApiState(
                    this.http.get<ReadingStatistics>(this.apiUrl),
                    'statistics',
                    'Unable to load your reading statistics. Please try again.'
                );
            })
        ),
        { initialValue: { status: 'loading' } as ApiState<'statistics', ReadingStatistics> }
    );
}
