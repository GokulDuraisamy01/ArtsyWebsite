import { Component, inject } from '@angular/core';
import { AuthService } from '../../auth.service';
import { FavoritesService } from './favorites.service';
import { NgStyle } from '@angular/common';
import { InteractiveTimerPipe } from './interactive-timer.pipe';
import { SearchService } from '../search-page/search-page.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [NgStyle, InteractiveTimerPipe],
  templateUrl: './favorites-page.component.html',
  styleUrl: './favorites-page.component.css'
})
export class FavoritesPageComponent {
  authService = inject(AuthService);
  searchService = inject(SearchService);
  favSerive = inject(FavoritesService);
  router = inject(Router);

  isAuthenticated = this.authService.isAuthenticated;
  favoriteArtists = this.favSerive.favoriteArtists;

  removeFav(event: Event, artist_id: string) {
    event.stopPropagation();
    this.favSerive.toggleFavoriteArtist(artist_id);
  }

  onArtistClick(artist_id: string): void {
    this.router.navigate(['/search']);
    this.searchService.switchArtist(artist_id);
  }
}
