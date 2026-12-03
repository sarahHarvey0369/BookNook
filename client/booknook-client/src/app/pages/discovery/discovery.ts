import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, Subject, switchMap } from 'rxjs';

import { ApiState } from '../../core/models/api-state.models';
import { CatalogBook } from '../../core/models/catalog.models';
import { Catalog } from '../../core/services/catalog';

@Component({
  imports: [],
  selector: 'app-discovery',
  styleUrl: './discovery.css',
  templateUrl: './discovery.html',
})
export class Discovery {
  private readonly catalog = inject(Catalog);
  private readonly searchRequests = new Subject<string>();

  readonly searchQuery = signal('');

  readonly searchState = toSignal<ApiState<'books', CatalogBook[]> | null>(
    this.searchRequests.pipe(
      switchMap(query =>
        this.catalog.searchBooks(query).pipe(
          map((result): ApiState<'books', CatalogBook[]> => ({
            status: 'success',
            books: result.books
          })),
          startWith<ApiState<'books', CatalogBook[]>>({
            status: 'loading'
          }),
          catchError(() =>
            of<ApiState<'books', CatalogBook[]>>({
              status: 'error',
              message: 'Unable to search for books. Please try again.'
            })
          )
        )
      )
    ),
    {
      initialValue: null
    }
  );

  onSearch(): void {
    const query = this.searchQuery().trim();

    if (!query) {
      return;
    }

    this.searchRequests.next(query);
  }
}