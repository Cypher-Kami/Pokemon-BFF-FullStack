<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Domain\Pokemon\Services\PokeApiService;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->favorites
        );
    }

    public function store(Request $request, PokeApiService $pokeApi)
    {
        $data = $request->validate([
            'pokemon_name' => 'required|string',
        ]);

        // Validar que el Pokémon exista
        $pokemon = $pokeApi->getPokemon($data['pokemon_name']);

        $favorite = Favorite::firstOrCreate([
            'user_id' => $request->user()->id,
            'pokemon_id' => $pokemon['id'],
        ], [
            'pokemon_name' => $pokemon['name'],
        ]);

        return response()->json($favorite, 201);
    }

    public function destroy(Request $request, int $pokemonId)
    {
        $request->user()
            ->favorites()
            ->where('pokemon_id', $pokemonId)
            ->delete();

        return response()->noContent();
    }
}
