import { Component, computed, inject } from '@angular/core';
import { SearchService } from '../search-page.service';
import { SpinnerService } from '../../../spinner/spinner.service';
import { AuthService } from '../../../auth.service';
import { FavoritesService } from '../../favorites-page/favorites.service';

@Component({
  selector: 'app-artist-info',
  standalone: true,
  imports: [],
  templateUrl: './artist-info.component.html',
  styleUrl: './artist-info.component.css'
})
export class ArtistInfoComponent {
  searchService = inject(SearchService);
  spinnerService = inject(SpinnerService);
  authService = inject(AuthService);
  favService = inject(FavoritesService);

  activeTab = this.searchService.activeTab;
  artistData = this.searchService.artistData;
  artworkData = this.searchService.artworkData;
  selectedArtistId = this.searchService.selectedArtistId;

  isLoading = this.spinnerService.isLoading;
  isAuthenticated = this.authService.isAuthenticated;

  switchTab(tab: 'info' | 'artwork') {
    this.searchService.switchTab(tab);
  }

  openCategoriesModal(artwork: { id: string, title: string, date: string, img_src: string }) {
    this.searchService.selectedArtworkDetail.set(artwork);
    this.searchService.loadArtworkCategories();
  }

  isFavorite = computed(() => {
    const favorites = this.favService.favoriteArtists();
    return favorites.some(artist => artist.id === this.selectedArtistId());
  });

  toggleFav() {
    this.favService.toggleFavoriteArtist(this.selectedArtistId());
  }
}
