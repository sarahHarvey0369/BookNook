import { Component, inject, signal } from '@angular/core';
import { Library as LibraryService } from '../../core/services/library';
import { Statistics as StatisticsService } from '../../core/services/statistics';
import { LibraryBook } from '../../core/models/library.models';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-library',
  styleUrl: './library.css',
  templateUrl: './library.html',
})
export class Library {
  private readonly libraryService = inject(LibraryService);
  private readonly statisticsService = inject(StatisticsService);

  readonly libraryState = this.libraryService.libraryState;
  readonly statisticsState = this.statisticsService.statisticsState;

  readonly removingBookId = signal<string | null>(null);
  readonly removeBookError = signal<string | null>(null);

  readonly summaryCards = [
    { key: 'totalBooks', label: 'Total Books' },
    { key: 'wantToRead', label: 'Want to Read' },
    { key: 'currentlyReading', label: 'Currently Reading' },
    { key: 'read', label: 'Read' },
    { key: 'onHold', label: 'On Hold' }
  ] as const;

  onRemoveBook(book: LibraryBook): void {
    const confirmed = confirm(`Are you sure you want to remove "${book.title}" from your library?`);

    if (!confirm) {
      return;
    }

    this.removingBookId.set(book.id);
    this.removeBookError.set(null);

    this.libraryService.removeBook(book.id).subscribe({
      error: () => {
        this.removeBookError.set(`Unable to remove "${book.title}". Please try again.`);
        this.removingBookId.set(null);
      },
      complete: () => {
        this.removingBookId.set(null);
      }
    });
  }
}
