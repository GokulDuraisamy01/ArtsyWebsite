import { Component, inject } from '@angular/core';
import { SearchService } from '../search-page.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent {

  searchService = inject(SearchService);
  showModal = this.searchService.showModal;
  selectedArtworkData = this.searchService.selectedArtworkDetail;
  categories = this.searchService.categories;

  isLoading = this.searchService.showModalSpinner;

  hideModal() {
    this.showModal.set(false);
  }

}
