"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import {
  fetchPokemonPage,
  addFavorite,
  removeFavorite,
} from "@/services/pokemon.service";
import { Pokemon } from "@/types/pokemon";
import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";

export default function PokemonPage() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const didFetch = useRef(false);
  
  // Filtros
  const [searchName, setSearchName] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { user, loading: authLoading } = useAuth();

  // Fetch inicial
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;

    fetchPokemonPage(30, 0)
      .then(({ pokemons, favorites, hasMore }) => {
        setPokemons(pokemons);
        setFavorites(favorites);
        setHasMore(hasMore);
        setOffset(30);
      })
      .finally(() => setLoading(false));
  }, []);

  // Scroll infinito
  useEffect(() => {
    const handleScroll = () => {
      if (
        !loadingMore &&
        hasMore &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200
      ) {
        loadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadingMore, hasMore, offset]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const { pokemons: newPokemons, hasMore: more } = await fetchPokemonPage(30, offset);
      setPokemons((prev) => {
        const existingIds = new Set(prev.map(p => p.id));
        const filtered = newPokemons.filter(p => !existingIds.has(p.id));
        return [...prev, ...filtered];
      });
      setHasMore(more);
      setOffset((prev) => prev + 30);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Favoritos con optimistic update
  const toggleFavorite = async (pokemon: Pokemon) => {
    const isFavorite = favorites.includes(pokemon.id);

    setFavorites((prev) =>
      isFavorite
        ? prev.filter((id) => id !== pokemon.id)
        : [...prev, pokemon.id]
    );

    try {
      if (isFavorite) {
        await removeFavorite(pokemon.id);
      } else {
        await addFavorite(pokemon.name);
      }
    } catch {
      setFavorites((prev) =>
        isFavorite
          ? [...prev, pokemon.id]
          : prev.filter((id) => id !== pokemon.id)
      );
    }
  };

  // Pokémons filtrados
  const filteredPokemons = useMemo(() => {
    return pokemons.filter((p) => {
      const matchesName = p.name.toLowerCase().includes(searchName.toLowerCase());
      const matchesType = !filterType || p.types.includes(filterType.toLowerCase());
      const matchesFavorites = !showFavoritesOnly || favorites.includes(p.id);
      return matchesName && matchesType && matchesFavorites;
    });
  }, [pokemons, searchName, filterType, showFavoritesOnly, favorites]);

  // Tipos únicos disponibles
  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    pokemons.forEach((p) => p.types.forEach((t) => types.add(t)));
    return Array.from(types).sort();
  }, [pokemons]);

  if (loading || authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Header favoritesCount={favorites.length} />

      {/* Filtros */}
      <div className="p-6 bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Buscar por nombre */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Search by name
              </label>
              <input
                type="text"
                placeholder="e.g. pikachu"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filtrar por tipo */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Filter by type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All types</option>
                {availableTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Mostrar solo favoritos */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Show favorites {user && <span className="text-green-600">✓</span>}
              </label>
              <label className={`flex items-center mt-2 ${user ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
                <input
                  type="checkbox"
                  checked={showFavoritesOnly}
                  onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                  disabled={!user}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed"
                />
                <span className="ml-2 text-sm">
                  {user ? 'Show only favorites' : 'Login required to filter favorites'}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
        {filteredPokemons.map((p) => (
          <div
            key={p.id}
            className={`border p-4 rounded-lg ${
              favorites.includes(p.id) ? "border-yellow-400 border-2" : ""
            }`}
          >
            <img src={p.image} alt={p.name} className="w-full" />
            <h3 className="capitalize font-bold text-center">{p.name}</h3>
            <p className="text-sm text-center text-gray-600">{p.types.join(", ")}</p>

            <button 
              onClick={() => toggleFavorite(p)}
              className="w-full mt-2 text-3xl"
              style={{ color: favorites.includes(p.id) ? "#facc15" : "#d1d5db" }}
            >
              {favorites.includes(p.id) ? "★" : "☆"}
            </button>
          </div>
        ))}
      </div>

      {loadingMore && (
        <div className="text-center py-8">
          <div className="text-lg">Loading more pokémons...</div>
        </div>
      )}

      {!hasMore && pokemons.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          You've seen all {pokemons.length} pokémons!
        </div>
      )}
    </>
  );
}
