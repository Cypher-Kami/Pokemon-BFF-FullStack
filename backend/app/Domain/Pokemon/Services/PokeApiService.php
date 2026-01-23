<?php

namespace App\Domain\Pokemon\Services;

use Illuminate\Support\Facades\Http;
use App\Domain\Pokemon\DTOs\PokemonDTO;

class PokeApiService
{
    private string $baseUrl = 'https://pokeapi.co/api/v2';

    public function getPokemons(int $limit = 30, int $offset = 0): array
    {
        $cacheKey = "pokemons_{$limit}_{$offset}";
        
        return cache()->remember($cacheKey, 86400, function () use ($limit, $offset) {
            $response = Http::timeout(30)->get("{$this->baseUrl}/pokemon", [
                'limit' => $limit,
                'offset' => $offset,
            ]);

            $results = $response->json()['results'] ?? [];
            $pokemons = [];

            foreach ($results as $pokemon) {
                try {
                    $pokemonData = Http::timeout(10)->get($pokemon['url'])->json();
                    $pokemons[] = PokemonDTO::fromApi($pokemonData);
                } catch (\Exception $e) {
                    continue;
                }
            }

            return $pokemons;
        });
    }

    public function getTotalCount(): int
    {
        return 1302;
    }

    public function getPokemon(string $name): array
    {
        $response = Http::get("{$this->baseUrl}/pokemon/{$name}");

        if ($response->failed()) {
            throw new \RuntimeException('Pokémon not found');
        }

        return PokemonDTO::fromApi($response->json());
    }
}
