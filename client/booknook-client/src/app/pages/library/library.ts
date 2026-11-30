import { Component, inject } from '@angular/core';
import { Library as LibraryService } from '../../core/services/library';
import { LibraryBook } from '../../core/models/library.models';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, startWith } from 'rxjs';
import { Statistics as StatisticsService } from '../../core/services/statistics';

@Component({
  imports: [],
  selector: 'app-library',
  styleUrl: './library.css',
  templateUrl: './library.html',
})
export class Library {
  private readonly libraryService = inject(LibraryService);
  private readonly statisticsService = inject(StatisticsService);

  readonly libraryState = this.libraryService.libraryState;
  readonly statisticsState = this.statisticsService.statisticsState;

  readonly summaryCards = [
    { key: 'totalBooks', label: 'Total Books' },
    { key: 'wantToRead', label: 'Want to Read' },
    { key: 'currentlyReading', label: 'Currently Reading' },
    { key: 'read', label: 'Read' },
    { key: 'onHold', label: 'On Hold' }
  ] as const;
}
