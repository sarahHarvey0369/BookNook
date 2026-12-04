export enum ReadingStatus {
  WantToRead = 0,
  CurrentlyReading = 1,
  Read = 2,
  OnHold = 3
}

export interface LibraryBook {
  id: string;
  externalBookId: string;
  catalogSource: string;
  title: string;
  authors: string[];
  description: string | null;
  isbn: string | null;
  coverImageUrl: string | null;
  publisher: string | null;
  publishedYear: number | null;
  pageCount: number | null;
  status: ReadingStatus;
  currentPage: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  addedAt: string;
  updatedAt: string | null;
}

export interface AddBookRequest {
    externalBookId: string;
    catalogSource: string;
    title: string;
    authors: string[];
    description: string | null;
    isbn: string | null;
    coverImageUrl: string | null;
    publisher: string | null;
    publishedYear: number | null;
    pageCount: number | null;
}