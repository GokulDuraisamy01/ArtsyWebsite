import { Component } from '@angular/core';
import { SearchBarComponent } from "./search-bar/search-bar.component";
import { SearchResultBoxComponent } from "./search-result-box/search-result-box.component";
import { ArtistInfoComponent } from "./artist-info/artist-info.component";
import { CategoriesComponent } from "./categories/categories.component";
import { SimilarArtistsComponent } from "./similar-artists/similar-artists.component";

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [SearchBarComponent, SearchResultBoxComponent, ArtistInfoComponent, CategoriesComponent, SimilarArtistsComponent],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.css'
})
export class SearchPageComponent {

}
