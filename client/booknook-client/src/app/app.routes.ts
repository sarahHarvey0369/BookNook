import { Routes } from '@angular/router';
import { Library } from './pages/library/library';
import { Discovery } from './pages/discovery/discovery';
import { Statistics } from './pages/statistics/statistics';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'library', component: Library, canActivate: [authGuard] },
    { path: 'discovery', component: Discovery, canActivate: [authGuard] },
    { path: 'statistics', component: Statistics, canActivate: [authGuard] },
    { path: '', redirectTo: 'library', pathMatch: 'full' },
    { path: '**', redirectTo: 'library' }
];
