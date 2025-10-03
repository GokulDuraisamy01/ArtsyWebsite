import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, lastValueFrom, throwError } from 'rxjs';
import { FavoritesService } from './app-content/favorites-page/favorites.service';
import { FavoriteArtist } from './models/favorite-artists';
import { NotificationService } from './notification/notification.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private httpClient = inject(HttpClient);
  private destroyRef = inject(DestroyRef);

  private router = inject(Router);
  private favService = inject(FavoritesService);
  private notificationService = inject(NotificationService);

  userData = signal<{
    id: string;
    fullName: string;
    email: string;
    password: string;
    userImg: string;
  }>({
    id: '',
    fullName: '',
    email: '',
    password: '',
    userImg: ''
  });

  loginError = signal<string | null>(null);
  registrationError = signal<string | null>(null);
  showLoadingSpinner = signal(false);
  isAuthenticated = signal(false);

  doLoginCall() {
    this.loginError.set(null);
    this.showLoadingSpinner.set(true);

    const subscription = this.httpClient
      .post<{
        user: {
          id: string;
          fullName: string;
          userImg: string;
          favoriteArtists: FavoriteArtist[];
        };
      }>(
        `/api/login`,
        { email: this.userData().email, password: this.userData().password },
        { withCredentials: true }
      )
      .pipe(
        catchError((error) => {
          this.loginError.set(error.error.message);
          return throwError(() => new Error('Login Failed'));
        }),
        finalize(() => {
          this.showLoadingSpinner.set(false);
        })
      )
      .subscribe({
        next: (results) => {
          this.userData.update((prev) => ({
            ...prev,
            id: results.user.id,
            fullName: results.user.fullName,
            userImg: results.user.userImg
          }));
          this.favService.favoriteArtists.set(results.user.favoriteArtists);
          this.router.navigate(['/search']);
          this.isAuthenticated.set(true);
          localStorage.setItem('loggedIn', 'true');
          this.notificationService.add('Logged in', 'success');
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  doRegistrationCall() {
    this.registrationError.set(null);
    this.showLoadingSpinner.set(true);

    const subscription = this.httpClient
      .post<{ user: { id: string; userImg: string } }>(
        `/api/register`,
        {
          fullName: this.userData().fullName,
          email: this.userData().email,
          password: this.userData().password,
        },
        { withCredentials: true }
      )
      .pipe(
        catchError((error) => {
          this.registrationError.set(error.error.message);
          return throwError(() => new Error('Registration Failed'));
        }),
        finalize(() => {
          this.showLoadingSpinner.set(false);
        })
      )
      .subscribe({
        next: (results) => {
          this.userData.update((prev) => ({
            ...prev,
            id: results.user.id,
            userImg: results.user.userImg,
          }));
          this.router.navigate(['/search']);
          this.isAuthenticated.set(true);
          localStorage.setItem('loggedIn', 'true');
          this.notificationService.add('Logged in', 'success');
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  logout(showNotification: boolean) {
    const subscription = this.httpClient
      .post('/api/logout', {}, { withCredentials: true })
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Logout Failed'));
        })
      )
      .subscribe({
        next: () => {
          this.userData.set({
            id: '',
            fullName: '',
            email: '',
            password: '',
            userImg: ''
          });
          this.favService.favoriteArtists.set([]);
          this.isAuthenticated.set(false);
          localStorage.removeItem('loggedIn');
          if (showNotification) {
            this.notificationService.add('Logged out', 'success');
          }
          this.router.navigate(['/search']);
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  deleteUser() {
    const subscription = this.httpClient
      .delete('/api/me', { withCredentials: true })
      .pipe(
        catchError(() => {
          return throwError(() => new Error('User Account Deletion Failed.'));
        })
      )
      .subscribe({
        next: () => {
          this.logout(false);
          this.notificationService.add('Account deleted', 'danger');
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  async checkAuthStillValid() {
    const results = await lastValueFrom(this.httpClient
      .get<{
        isAuthorized: boolean;
        id: string;
        fullName: string;
        email: string;
        userImg: string;
        favoriteArtists: FavoriteArtist[];
      }>('/api/me', { withCredentials: true })
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Auth check Failed'));
        })
      ))

      if(results.isAuthorized) {
        this.userData.set({ ...results, password: '' });
        this.favService.favoriteArtists.set(results.favoriteArtists);
        this.isAuthenticated.set(true);
      } else {
        const wasLoggedIn = localStorage.getItem('loggedIn') === 'true';
        localStorage.removeItem('loggedIn');
        this.logout(wasLoggedIn);
      }
  }
}
