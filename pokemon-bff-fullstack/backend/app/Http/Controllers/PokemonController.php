<?php

namespace App\Http\Controllers;

use App\Domain\Pokemon\Services\PokeApiService;
use App\Domain\Pokemon\DTOs\PokemonDTO;

class PokemonController extends Controller
{
    public function index(PokeApiService $service)
    {
        $list = $service->getPokemons();

        $pokemons = collect($list)->map(function ($item) use ($service) {
            $data = $service->getPokemon($item['name']);
            return PokemonDTO::fromApi($data);
        });

        return response()->json($pokemons);
    }
}
