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
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Star, Search, Filter, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function PokemonPage() {
  const router = useRouter();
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

  // Redirigir si no hay usuario autenticado
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [authLoading, user, router]);

  // Fetch inicial
  useEffect(() => {
    if (didFetch.current || authLoading || !user) return;
    didFetch.current = true;

    fetchPokemonPage(30, 0)
      .then(({ pokemons, favorites, hasMore }) => {
        setPokemons(pokemons);
        setFavorites(favorites);
        setHasMore(hasMore);
        setOffset(30);
      })
      .catch((error) => {
        console.error("Error fetching pokemon:", error);
        toast.error("Failed to load Pokémon");
      })
      .finally(() => setLoading(false));
  }, [authLoading, user]);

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
    if (!user) {
      toast.error("Please login to add favorites");
      return;
    }

    const isFavorite = favorites.includes(pokemon.id);

    setFavorites((prev) =>
      isFavorite
        ? prev.filter((id) => id !== pokemon.id)
        : [...prev, pokemon.id]
    );

    try {
      if (isFavorite) {
        await removeFavorite(pokemon.id);
        toast.success(`${pokemon.name} removed from favorites`);
      } else {
        await addFavorite(pokemon.name);
        toast.success(`${pokemon.name} added to favorites!`);
      }
    } catch (error: any) {
      setFavorites((prev) =>
        isFavorite
          ? [...prev, pokemon.id]
          : prev.filter((id) => id !== pokemon.id)
      );
      const errorMessage = error.response?.data?.message || "Failed to update favorites";
      toast.error(errorMessage);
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
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading Pokémon...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header favoritesCount={favorites.length} />

      {/* Filtros */}
      <div className="border-b bg-muted/40">
        <div className="container mx-auto px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Buscar por nombre */}
            <div className="space-y-2">
              <Label htmlFor="search" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Search by name
              </Label>
              <Input
                id="search"
                type="text"
                placeholder="e.g. pikachu"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>

            {/* Filtrar por tipo */}
            <div className="space-y-2">
              <Label htmlFor="type" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter by type
              </Label>
              <select
                id="type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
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
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                Show favorites {user && <CheckCircle2 className="h-4 w-4 text-green-600" />}
              </Label>
              <label className={`flex items-center space-x-2 mt-2 ${user ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
                <Checkbox
                  checked={showFavoritesOnly}
                  onCheckedChange={(checked) => setShowFavoritesOnly(checked as boolean)}
                  disabled={!user}
                />
                <span className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {user ? 'Show only favorites' : 'Login required to filter favorites'}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Pokémons */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredPokemons.map((p) => (
            <Card
              key={p.id}
              className={`group hover:shadow-lg transition-all duration-200 ${
                favorites.includes(p.id) 
                  ? "border-yellow-400 border-2 shadow-md shadow-yellow-100" 
                  : "hover:border-primary/50"
              }`}
            >
              <CardContent className="p-4">
                <div className="aspect-square relative mb-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-200"
                  />
                </div>
                <h3 className="capitalize font-semibold text-center text-lg mb-2">
                  {p.name}
                </h3>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {p.types.map((type) => (
                    <Badge 
                      key={type} 
                      variant="secondary"
                      className="text-xs capitalize"
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button
                  onClick={() => toggleFavorite(p)}
                  variant="ghost"
                  size="sm"
                  className="w-full"
                >
                  <Star 
                    className={`h-5 w-5 transition-all ${
                      favorites.includes(p.id)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-400 hover:text-yellow-400"
                    }`}
                  />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {loadingMore && (
        <div className="flex justify-center py-8">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-muted-foreground">Loading more pokémons...</span>
          </div>
        </div>
      )}

      {!hasMore && pokemons.length > 0 && (
        <div className="text-center py-8 text-muted-foreground">
          You've seen all {pokemons.length} pokémons!
        </div>
      )}
    </>
  );
}
