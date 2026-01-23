import api from "./api";
import { Favorite, PokemonPageResponse } from "@/types/pokemon";

export const addFavorite = async (name: string): Promise<Favorite> => {
  const { data } = await api.post("/favorites", {
    pokemon_name: name,
  });
  return data;
};

export const removeFavorite = async (pokemonId: number): Promise<void> => {
  await api.delete(`/favorites/${pokemonId}`);
};

export const fetchPokemonPage = async (limit = 30, offset = 0): Promise<PokemonPageResponse & { total: number; hasMore: boolean }> => {
  const { data } = await api.get("/pokemon", {
    params: { limit, offset }
  });
  return data;
};