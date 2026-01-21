<?php

namespace App\Domain\Pokemon\Services;

use Illuminate\Support\Facades\Http;

class PokeApiService
{
    private string $baseUrl = 'https://pokeapi.co/api/v2';

    public function getPokemons(int $limit = 150): array
    {
        $response = Http::get("{$this->baseUrl}/pokemon", [
            'limit' => $limit,
        ]);

        if ($response->failed()) {
            throw new \RuntimeException('Error fetching Pokémon list');
        }

        return $response->json()['results'];
    }

    public function getPokemon(string $name): array
    {
        $response = Http::get("{$this->baseUrl}/pokemon/{$name}");

        if ($response->failed()) {
            throw new \RuntimeException('Pokémon not found');
        }

        return $response->json();
    }
}
