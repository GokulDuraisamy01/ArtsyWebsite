import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { FavoriteArtist } from '../../models/favorite-artists';
import { HttpClient } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../../notification/notification.service';

@Injectable({
    providedIn: 'root'
})
export class FavoritesService {
    private httpClient = inject(HttpClient);
    private destroyRef = inject(DestroyRef);
    favoriteArtists = signal<FavoriteArtist[]>([]);

    private notificationService = inject(NotificationService);

    toggleFavoriteArtist(artistId: string) {
        const subscription = this.httpClient
          .put<{
            message: string;
            isFavorite?: boolean;
            artistData?: FavoriteArtist;
          }>(`/api/favorites/${artistId}`, {}, { withCredentials: true })
          .pipe(
            catchError(() => {
              return throwError(
                () => new Error('Adding/Removing Favorites Failed.')
              );
            })
          )
          .subscribe({
            next: (result) => {
              if (Object.prototype.hasOwnProperty.call(result, 'isFavorite')) {
                this.favoriteArtists.update(prev =>
                  result.artistData && result.isFavorite  
                    ? [result.artistData, ...prev]
                    : prev.filter(artist => artist.id !== artistId)
                );
                if(result.isFavorite) {
                  this.notificationService.add('Added to favorites', 'success')
                } else {
                  this.notificationService.add('Removed from favorites', 'danger');
                }
              }
            },
            error: (error: Error) => {
              console.log(error.message);
            },
          });
    
        this.destroyRef.onDestroy(() => subscription.unsubscribe());
      }
}
