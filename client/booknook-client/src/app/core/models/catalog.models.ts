export interface CatalogBook {
    externalId: string;
    source: string;
    title: string;
    authors: string[];
    description: string | null;
    isbn: string | null;
    coverImageUrl: string | null;
    publisher: string | null;
    publishedYear: number | null;
    pageCount: number | null;
}

export interface CatalogSearchResult {
    books: CatalogBook[];
    totalResults: number;
}