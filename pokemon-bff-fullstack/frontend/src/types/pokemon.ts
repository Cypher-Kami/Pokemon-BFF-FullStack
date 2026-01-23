export interface Pokemon {
  id: number;
  name: string;
  image: string;
  types: string[];
}

export interface Favorite {
  id: number;
  pokemon_id: number;
  pokemon_name: string;
}

export type PokemonPageResponse = {
  pokemons: Pokemon[];
  favorites: number[];
};