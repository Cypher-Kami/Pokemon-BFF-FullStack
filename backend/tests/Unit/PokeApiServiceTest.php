<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Domain\Pokemon\Services\PokeApiService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class PokeApiServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    public function test_get_pokemons_returns_array_of_pokemon_dtos(): void
    {
        // Deshabilitar caché para el test
        Cache::shouldReceive('remember')
            ->andReturnUsing(function ($key, $ttl, $callback) {
                return $callback();
            });

        // Mock de todas las llamadas HTTP
        Http::fake([
            'https://pokeapi.co/api/v2/pokemon?*' => Http::response([
                'results' => [
                    ['name' => 'bulbasaur', 'url' => 'https://pokeapi.co/api/v2/pokemon/1/'],
                    ['name' => 'ivysaur', 'url' => 'https://pokeapi.co/api/v2/pokemon/2/'],
                ],
            ]),
            'https://pokeapi.co/api/v2/pokemon/1/' => Http::response([
                'id' => 1,
                'name' => 'bulbasaur',
                'types' => [
                    ['type' => ['name' => 'grass']],
                    ['type' => ['name' => 'poison']],
                ],
                'sprites' => [
                    'other' => [
                        'official-artwork' => [
                            'front_default' => 'https://example.com/bulbasaur.png'
                        ]
                    ]
                ],
            ]),
            'https://pokeapi.co/api/v2/pokemon/2/' => Http::response([
                'id' => 2,
                'name' => 'ivysaur',
                'types' => [
                    ['type' => ['name' => 'grass']],
                    ['type' => ['name' => 'poison']],
                ],
                'sprites' => [
                    'other' => [
                        'official-artwork' => [
                            'front_default' => 'https://example.com/ivysaur.png'
                        ]
                    ]
                ],
            ]),
        ]);

        $service = new PokeApiService();
        $result = $service->getPokemons(2, 0);

        $this->assertIsArray($result);
        $this->assertCount(2, $result);
        $this->assertEquals(1, $result[0]['id']);
        $this->assertEquals('bulbasaur', $result[0]['name']);
        $this->assertContains('grass', $result[0]['types']);
    }

    public function test_get_pokemon_returns_single_pokemon_data(): void
    {
        Http::fake([
            'https://pokeapi.co/api/v2/pokemon/pikachu' => Http::response([
                'id' => 25,
                'name' => 'pikachu',
                'types' => [
                    ['type' => ['name' => 'electric']],
                ],
                'sprites' => [
                    'other' => [
                        'official-artwork' => [
                            'front_default' => 'https://example.com/pikachu.png'
                        ]
                    ]
                ],
            ]),
        ]);

        $service = new PokeApiService();
        $result = $service->getPokemon('pikachu');

        $this->assertEquals(25, $result['id']);
        $this->assertEquals('pikachu', $result['name']);
        $this->assertContains('electric', $result['types']);
    }

    public function test_get_pokemon_throws_exception_when_not_found(): void
    {
        Http::fake([
            'https://pokeapi.co/api/v2/pokemon/invalid' => Http::response([], 404),
        ]);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Pokémon not found');

        $service = new PokeApiService();
        $service->getPokemon('invalid');
    }

    public function test_get_total_count_returns_1302(): void
    {
        $service = new PokeApiService();
        $total = $service->getTotalCount();

        $this->assertEquals(1302, $total);
    }
}
