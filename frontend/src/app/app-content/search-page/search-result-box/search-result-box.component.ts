import { Component, computed, inject } from '@angular/core';
import { SearchService } from '../search-page.service';
import { AuthService } from '../../../auth.service';
import { FavoritesService } from '../../favorites-page/favorites.service';


@Component({
  selector: 'app-search-result-box',
  standalone: true,
  imports: [],
  templateUrl: './search-result-box.component.html',
  styleUrl: './search-result-box.component.css'
})
export class SearchResultBoxComponent {

  private searchService = inject(SearchService);
  private authService = inject(AuthService);
  private favService = inject(FavoritesService);

  searchResultsData = this.searchService.searchResultsData;
  selectedArtistId = this.searchService.selectedArtistId;

  isAuthenticated = this.authService.isAuthenticated;

  onArtistClick(artist_id: string): void {
    if(this.selectedArtistId() !== artist_id) {
      this.searchService.switchArtist(artist_id);
    }
  }

  isFavorite = computed(() => {
    const favorites = this.favService.favoriteArtists();
    return (artistId: string) => favorites.some(artist => artist.id === artistId);
  });

  toggleFav(event: Event, artist_id: string) {
    event.stopPropagation();
    this.favService.toggleFavoriteArtist(artist_id);
  }

}
