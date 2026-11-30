import { ApiState } from './../models/api-state.models';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { LibraryBook } from '../models/library.models';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Auth } from './auth';

@Service()
export class Library {
    private readonly http = inject(HttpClient);
    private readonly auth = inject(Auth);
    private readonly apiUrl = `${environment.apiUrls.library}/api/library`;

    readonly libraryState =  toSignal(
        toObservable(this.auth.currentUser).pipe(
            switchMap(user => {
                if (!user) {
                    return of <ApiState<'books', LibraryBook[]>>({
                        status: 'success',
                        books: []
                    });
                }
                return this.http.get<LibraryBook[]>(this.apiUrl).pipe(
                    map((books): ApiState<'books', LibraryBook[]> => ({
                        status: 'success',
                        books
                    })),
                    startWith<ApiState<'books', LibraryBook[]>>({ status: 'loading' }),
                    catchError(() =>
                        of<ApiState<'books', LibraryBook[]>>({
                            status: 'error',
                            message: 'Unable to load your library. Please try again.'
                        })
                    )
                );
            })
        ),
        { initialValue: { status: 'loading' } as ApiState<'books', LibraryBook[]> }
    );
}
