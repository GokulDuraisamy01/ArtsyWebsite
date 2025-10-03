import { Routes } from '@angular/router';
import { SearchPageComponent } from './app-content/search-page/search-page.component';
import { LoginPageComponent } from './app-content/login-page/login-page.component';
import { RegistrationPageComponent } from './app-content/registration-page/registration-page.component';
import { AuthGuard } from './route-protection/auth.guard';
import { NoAuthGuard } from './route-protection/no-auth.guard';
import { FavoritesPageComponent } from './app-content/favorites-page/favorites-page.component';

export const routes: Routes = [
    { path: 'search', component: SearchPageComponent },
    { path: 'login', component: LoginPageComponent, canActivate: [NoAuthGuard] },
    { path: 'register', component: RegistrationPageComponent, canActivate: [NoAuthGuard] },
    { path: 'favorites', component: FavoritesPageComponent, canActivate: [AuthGuard] },
    { path: '', redirectTo: 'search', pathMatch: 'full' },
    { path: '**', redirectTo: '/search' }
];
