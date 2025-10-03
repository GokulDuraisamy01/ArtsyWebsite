import { SimilarArtist } from "./similar-artists.model";

export interface ArtistData {
  name: string;
  biography: string;
  nationality: string;
  birthday: string;
  deathday: string;
  similarArtists?: SimilarArtist[];
}
