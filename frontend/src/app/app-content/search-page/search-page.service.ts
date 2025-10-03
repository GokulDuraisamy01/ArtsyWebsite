import { DestroyRef, effect, inject, Injectable, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { catchError, finalize, throwError } from 'rxjs';
import { SpinnerService } from '../../spinner/spinner.service';

// Models
import { SearchResults } from '../../models/search-results.model';
import { ArtistData } from '../../models/artist-data.model';
import { ArtworkData } from '../../models/artwork-data.model';
import { Categories } from '../../models/categories.model';
import { ArtworkDetail } from '../../models/artwork-details.model';
import { AuthService } from '../../auth.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private httpClient = inject(HttpClient);
  private destroyRef = inject(DestroyRef);
  private loadingService = inject(SpinnerService);
  private authService = inject(AuthService);
  showSearchButtonSpinner = signal(false);

  searchResultsData = signal<SearchResults | null>(null);
  artistData = signal<ArtistData | null>(null);
  artworkData = signal<ArtworkData | null>(null);
  categories = signal<Categories | null>(null);
  selectedArtworkDetail = signal<ArtworkDetail | null>(null);
  selectedArtistId = signal<string>('');
  selectedSimilarArtistId = signal<string>('');
  activeTab = signal<'info' | 'artwork'>('info');
  showModalSpinner = signal(false);
  showModal = signal(false);

  isAuthenticated = this.authService.isAuthenticated;

  constructor() {
    this.selectedArtistId.set(this.getFromLocalStorage('artistId', ''));
    this.artistData.set(this.getFromLocalStorage('artistData', null));
    this.artworkData.set(this.getFromLocalStorage('artworkData', null));
    this.activeTab.set(this.getFromLocalStorage('lastActiveTab', 'info'));

    effect(() => {
      const artistId = this.selectedArtistId();
      if (!artistId) return;

      if (this.activeTab() === 'info' && !this.artistData() && !this.isAuthenticated()) {
        this.loadArtistDetails();
      }

      if (this.activeTab() === 'info' && this.isAuthenticated() && !this.artistData()?.similarArtists) {
        this.loadArtistDetails();
      }

      if (this.activeTab() === 'artwork' && !this.artworkData()) {
        this.loadArtworks();
      }
    });

    effect(() => {
      this.updateLocalStorage('artistId', this.selectedArtistId());
      this.updateLocalStorage('artistData', this.artistData());
      this.updateLocalStorage('artworkData', this.artworkData());
      this.updateLocalStorage('lastActiveTab', this.activeTab());
    });
  }

  private updateLocalStorage(key: string, value: unknown) {
    if (value) {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      localStorage.removeItem(key);
    }
  }

  private getFromLocalStorage<T>(key: string, defaultValue: T): T {
    const storedValue = localStorage.getItem(key);
    if (!storedValue) return defaultValue;

    return JSON.parse(storedValue);
  }

  switchArtist(artistId: string) {
    this.artistData.set(null);
    this.artworkData.set(null);
    this.selectedArtistId.set(artistId);
    localStorage.setItem('artistId', artistId);
  }

  loadSearchResults(query: string) {
    this.showSearchButtonSpinner.set(true);

    const subscription = this.httpClient
      .get<{
        count: number;
        data: [{ title: string; artist_id: string; img_src: string }];
      } | null>(`/api/search/${query}`)
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Search Failed'));
        }),
        finalize(() => this.showSearchButtonSpinner.set(false))
      )
      .subscribe({
        next: (results) => {
          this.searchResultsData.set(results);
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  loadArtistDetails() {
    this.artistData.set(null);
    this.loadingService.show();

    let url = `/api/artists/${this.selectedArtistId()}`;
    
    if (this.authService.isAuthenticated()) {
        url += '?similar_artists=true';
    }

    const subscription = this.httpClient
      .get<ArtistData>(url)
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Search Failed'));
        }),
        finalize(() => {
          this.loadingService.hide();
        })
      )
      .subscribe({
        next: (results) => {
          this.artistData.set(results);

          localStorage.setItem('artistId', this.selectedArtistId());
          localStorage.setItem('artistData', JSON.stringify(results));
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  loadArtworks() {
    this.artworkData.set(null);
    this.loadingService.show();

    const subscription = this.httpClient
      .get<{
        count: number;
        data: [{ id: string; title: string; date: string; img_src: string }];
      }>(`/api/artworks/${this.selectedArtistId()}`)
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Search Failed'));
        }),
        finalize(() => {
          this.loadingService.hide();
        })
      )
      .subscribe({
        next: (results) => {
          this.artworkData.set(results);
          localStorage.setItem('artworkData', JSON.stringify(results));
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  switchTab(tab: 'info' | 'artwork') {
    this.activeTab.set(tab);
  }

  loadArtworkCategories() {
    this.categories.set(null);
    this.showModal.set(true);
    this.showModalSpinner.set(true);
    const subscription = this.httpClient
      .get<{
        count: number;
        data: [{ id: string; name: string; img_src: string }];
      }>(
        `/api/categories/${
          this.selectedArtworkDetail()!.id
        }`
      )
      .pipe(
        catchError(() => {
          return throwError(() => new Error('Search Failed'));
        }),
        finalize(() => this.showModalSpinner.set(false))
      )
      .subscribe({
        next: (results) => {
          this.categories.set(results);
        },
        error: (error: Error) => {
          console.log(error.message);
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  clearAll() {
    this.selectedArtistId.set('');
    this.searchResultsData.set(null);
    this.artistData.set(null);
    this.artworkData.set(null);
    this.selectedArtworkDetail.set(null);
    this.activeTab.set('info');

    localStorage.clear();
    localStorage.setItem('lastActiveTab', JSON.stringify('info'));
  }
}
