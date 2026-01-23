<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Domain\Pokemon\Services\PokeApiService;

class CachePokemonsCommand extends Command
{
    protected $signature = 'pokemon:cache';
    protected $description = 'Pre-cache pokémons from PokeAPI';

    public function handle(PokeApiService $pokeApiService)
    {
        $this->info('Caching pokémons...');
        
        $pokemons = $pokeApiService->getPokemons();
        
        $this->info('Cached ' . count($pokemons) . ' pokémons successfully!');
        
        return 0;
    }
}
