<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class PokemonCacheSeeder extends Seeder
{
    public function run()
    {
        $this->command->info('Fetching 150 pokémons...');
        
        $response = Http::timeout(30)->get('https://pokeapi.co/api/v2/pokemon', [
            'limit' => 150,
        ]);

        $results = $response->json()['results'] ?? [];
        $pokemons = [];
        $chunks = array_chunk($results, 30);
        
        $bar = $this->command->getOutput()->createProgressBar(count($chunks));
        $bar->start();

        foreach ($chunks as $chunk) {
            $responses = Http::pool(function ($pool) use ($chunk) {
                foreach ($chunk as $pokemon) {
                    $pool->timeout(15)->get($pokemon['url']);
                }
            });

            foreach ($responses as $response) {
                if (!($response instanceof \Throwable) && $response->successful()) {
                    $data = $response->json();
                    $pokemons[] = [
                        'id' => $data['id'],
                        'name' => $data['name'],
                        'image' => $data['sprites']['other']['official-artwork']['front_default']
                            ?? $data['sprites']['front_default'],
                        'types' => array_map(
                            fn ($type) => $type['type']['name'],
                            $data['types']
                        ),
                    ];
                }
            }
            
            $bar->advance();
        }

        $bar->finish();
        $this->command->newLine();

        // Guardar en caché
        cache()->put('pokemons_150', $pokemons, 86400);
        
        $this->command->info('Cached ' . count($pokemons) . ' pokémons successfully!');
    }
}
