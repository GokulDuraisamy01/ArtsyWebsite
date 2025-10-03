import { Component, computed, inject } from '@angular/core';
import { SearchService } from '../search-page.service';
import { AuthService } from '../../../auth.service';
import { FavoritesService } from '../../favorites-page/favorites.service';

@Component({
  selector: 'app-similar-artists',
  standalone: true,
  imports: [],
  templateUrl: './similar-artists.component.html',
  styleUrl: './similar-artists.component.css'
})
export class SimilarArtistsComponent {
  searchService = inject(SearchService);
  authService = inject(AuthService);
  favService = inject(FavoritesService);

  activeTab = this.searchService.activeTab;
  isAuthenticated = this.authService.isAuthenticated;

  artistData = this.searchService.artistData;
  selectedArtistId = this.searchService.selectedArtistId;

  similarArtists = computed(() => {
    const artistDataValue = this.artistData();
    return artistDataValue?.similarArtists || [];
  });

  isFavorite = computed(() => {
    const favorites = this.favService.favoriteArtists();
    return (artistId: string) => favorites.some(artist => artist.id === artistId);
  });
  
  toggleFav(event: Event, artist_id: string) {
    event.stopPropagation();
    this.favService.toggleFavoriteArtist(artist_id);
  }

    onArtistClick(artist_id: string) {
      if(this.selectedArtistId() !== artist_id) {
        this.searchService.switchArtist(artist_id);
      }
    }

}
