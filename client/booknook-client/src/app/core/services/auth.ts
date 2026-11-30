import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { AuthUser, LoginRequest, LoginResponse, RegisterRequest } from '../models/auth.models';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Service()
export class Auth {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);

    private readonly apiUrl = `${environment.apiUrls.identity}/api/auth`;
    private readonly tokenKey = 'booknook_access_token';
    private readonly userKey = 'booknook_user';
    private expiryTimer: ReturnType<typeof setTimeout> | undefined;

    readonly currentUser = signal<AuthUser | null>(this.loadCurrentUser());

    constructor() {
        const user = this.currentUser();

        if (user) {
            this.scheduleExpiration(user.expiresAt);
        }
    }

    register(request: RegisterRequest): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(
            `${this.apiUrl}/register`,
            request
        );
    }

    login(request: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${this.apiUrl}/login`,
            request
        ).pipe(
            tap(response => this.saveSession(response))
        );
    }

    logout(): void {
        if (this.expiryTimer) {
            clearTimeout(this.expiryTimer);
            this.expiryTimer = undefined;
        }

        this.clearStoredSession();
        this.currentUser.set(null);
    }

    getAccessToken(): string | null {
        return localStorage.getItem(this.tokenKey);
    }

    isAuthenticated(): boolean {
        return !!this.currentUser() && !!this.getAccessToken();
    }

    handleUnauthorized(): void {
        this.expireSession();
    }

    private saveSession(response: LoginResponse): void {
        localStorage.setItem(this.tokenKey, response.accessToken);

        const user: AuthUser = {
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            expiresAt: response.expiresAt
        }

        localStorage.setItem(this.userKey, JSON.stringify(user));
        this.currentUser.set(user);
        this.scheduleExpiration(user.expiresAt);
    }

    private loadCurrentUser(): AuthUser | null {
        const token = localStorage.getItem(this.tokenKey);
        const user = localStorage.getItem(this.userKey);

        if (!token || !user) {
            this.clearStoredSession();
            return null;
        }

        try {
            const currentUser = JSON.parse(user) as AuthUser;
            const expirationTime = new Date(currentUser.expiresAt).getTime();

            if (!Number.isFinite(expirationTime) || expirationTime <= Date.now()) {
                this.clearStoredSession();
                return null;
            }
            
            return currentUser;
        } catch {
            this.clearStoredSession();
            return null;
        }
    }

    private scheduleExpiration(expiresAt: string): void {
        if (this.expiryTimer) {
            clearTimeout(this.expiryTimer);
        }

        const expirationTime = new Date(expiresAt).getTime();
        const timeUntilExpiration = expirationTime - Date.now();

        if (!Number.isFinite(expirationTime) || timeUntilExpiration <= 0) {
            this.expireSession();
            return;
        }

        this.expiryTimer = setTimeout(() => {
            this.expireSession();
        }, timeUntilExpiration);
    }

    private expireSession(): void {
        this.clearStoredSession();
        this.currentUser.set(null);
        this.router.navigate(['/login']);
    }

    private clearStoredSession(): void {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
    }
}
