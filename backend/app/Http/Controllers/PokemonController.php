<?php

namespace App\Http\Controllers;

use App\Domain\Pokemon\Services\PokeApiService;
use Illuminate\Http\Request;

class PokemonController extends Controller
{
    public function __invoke(Request $request, PokeApiService $pokeApiService)
    {
        $limit = $request->query('limit', 30);
        $offset = $request->query('offset', 0);
        
        $pokemons = $pokeApiService->getPokemons($limit, $offset);
        $total = $pokeApiService->getTotalCount();
        
        return response()->json([
            'pokemons' => $pokemons,
            'favorites' => $request->user()
                ->favorites()
                ->pluck('pokemon_id')
                ->toArray(),
            'total' => $total,
            'hasMore' => ($offset + $limit) < $total,
        ]);
    }
}
