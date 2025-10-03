import { Component, inject } from '@angular/core';
import { SearchService } from '../search-page.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.css'
})
export class SearchBarComponent {

  searchQuery = '';
  private searchService = inject(SearchService);
  isLoading = this.searchService.showSearchButtonSpinner;

  get isSearchQueryEmpty(): boolean {
    return !this.searchQuery;
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.searchService.loadSearchResults(this.searchQuery);
    }
  }

  onClear() {
    this.searchQuery = '';
    this.searchService.clearAll();
  }

}
