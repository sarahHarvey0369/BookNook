import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { CatalogSearchResult } from '../models/catalog.models';

@Service()
export class Catalog {
    private readonly http = inject(HttpClient);

    private readonly apiUrl = `${environment.apiUrls.catalog}/api/catalog`;

    searchBooks(query: string, page = 1, pageSize = 20) {
        const params = new HttpParams()
            .set('query', query)
            .set('page', page)
            .set('pageSize', pageSize);

        return this.http.get<CatalogSearchResult>(
            `${this.apiUrl}/search`,
            { params }
        );
    }
}