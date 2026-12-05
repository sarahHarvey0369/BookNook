import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, Observable, of, startWith, Subject, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiState } from '../models/api-state.models';
import { AddBookRequest, LibraryBook } from '../models/library.models';
import { toApiState } from '../utils/api-state';
import { Auth } from './auth';

@Service()
export class Library {
    private readonly http = inject(HttpClient);
    private readonly auth = inject(Auth);
    private readonly apiUrl = `${environment.apiUrls.library}/api/library`;

    private readonly refreshRequests = new Subject<void>();
    readonly refresh$ = this.refreshRequests.asObservable();

    readonly libraryState = toSignal(
        combineLatest([
            toObservable(this.auth.currentUser),
            this.refreshRequests.pipe(startWith(undefined))
        ]).pipe(
            switchMap(([user]) => {
                if (!user) {
                    return of<ApiState<'books', LibraryBook[]>>({
                        status: 'success',
                        books: []
                    });
                }
                return toApiState(
                    this.http.get<LibraryBook[]>(this.apiUrl),
                    'books',
                    'Unable to load your library. Please try again.'
                );
            })
        ),
        { initialValue: { status: 'loading' } as ApiState<'books', LibraryBook[]> }
    );

    addBook(request: AddBookRequest): Observable<LibraryBook> {
        return this.http.post<LibraryBook>(this.apiUrl, request).pipe(
            tap(() => this.refreshRequests.next())
        );
    }

    removeBook(bookId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${bookId}`).pipe(
        tap(() => this.refreshRequests.next())
    );
}
}
