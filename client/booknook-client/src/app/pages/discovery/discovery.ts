import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, Subject, switchMap } from 'rxjs';

import { ApiState } from '../../core/models/api-state.models';
import { CatalogBook } from '../../core/models/catalog.models';
import { Catalog } from '../../core/services/catalog';
import { AddBookRequest } from '../../core/models/library.models';
import { Library } from '../../core/services/library';
import { toApiState } from '../../core/utils/api-state';

type BookActionState = 'adding' | 'added' | 'error';

@Component({
  imports: [],
  selector: 'app-discovery',
  styleUrl: './discovery.css',
  templateUrl: './discovery.html',
})
export class Discovery {
  private readonly catalog = inject(Catalog);
  private readonly library = inject(Library);

  readonly bookActionLabels: Record<BookActionState, string> = {
    adding: 'Adding...',
    added: 'Added',
    error: 'Try Again'
  };

  readonly blockedStates: BookActionState[] = [
    'adding',
    'added',
  ];

  private readonly searchRequests = new Subject<string>();
  readonly libraryState = this.library.libraryState;
  readonly bookActionStates = signal<Record<string, BookActionState>>({});
  readonly searchQuery = signal('');

  readonly searchState = toSignal<ApiState<'books', CatalogBook[]> | null>(
    this.searchRequests.pipe(
      switchMap(query =>
        toApiState(
          this.catalog.searchBooks(query).pipe(
            map(result => result.books)
          ),
          'books',
          'Unable to search for books. Please try again.'
        )
      )
    ),
    {
      initialValue: null
    }
  );

  private getBookKey(book: CatalogBook): string {
    return `${book.source}:${book.externalId}`;
  }

  isBookInLibrary(book: CatalogBook): boolean {
    const state = this.libraryState();

    if (state.status !== 'success') {
      return false;
    }

    return state.books.some(libraryBook =>
      libraryBook.externalBookId === book.externalId &&
      libraryBook.catalogSource === book.source
    );
  }

  onSearch(): void {
    const query = this.searchQuery().trim();

    if (!query) {
      return;
    }

    this.searchRequests.next(query);
  }

  onAddToLibrary(book: CatalogBook): void {
    const bookKey = this.getBookKey(book);
    const currentState = this.bookActionStates()[bookKey];

    if (this.blockedStates.includes(currentState)) {
      return;
    }

    this.updateBookActionState(bookKey, 'adding');

    const request = this.mapToBookRequest(book);

    this.library.addBook(request).subscribe({
      next: () => {
        this.updateBookActionState(bookKey, 'added');
      },
      error: () => {
        this.updateBookActionState(bookKey, 'error');
      }
    });
  }
  
  private updateBookActionState(bookKey: string, state: BookActionState): void {
    this.bookActionStates.update(states => ({
        ...states,
        [bookKey]: state
    }));
  }

  private mapToBookRequest(book: CatalogBook): AddBookRequest {
    return {
      externalBookId: book.externalId,
      catalogSource: book.source,
      title: book.title,
      authors: book.authors,
      description: book.description,
      isbn: book.isbn,
      coverImageUrl: book.coverImageUrl,
      publisher: book.publisher,
      publishedYear: book.publishedYear,
      pageCount: book.pageCount
    };
  }
}