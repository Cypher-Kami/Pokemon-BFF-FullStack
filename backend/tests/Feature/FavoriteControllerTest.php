<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Favorite;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tymon\JWTAuth\Facades\JWTAuth;

class FavoriteControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create();
        $this->token = JWTAuth::fromUser($this->user);
    }

    public function test_user_can_add_favorite_pokemon(): void
    {
        // Mock de PokeAPI para validar que el pokemon existe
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

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/favorites', [
            'pokemon_name' => 'pikachu',
        ]);

        $response->assertStatus(201);
        
        $this->assertDatabaseHas('favorites', [
            'user_id' => $this->user->id,
            'pokemon_id' => 25,
            'pokemon_name' => 'pikachu',
        ]);
    }

    public function test_user_can_remove_favorite_pokemon(): void
    {
        $favorite = Favorite::create([
            'user_id' => $this->user->id,
            'pokemon_id' => 25,
            'pokemon_name' => 'pikachu',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson("/api/favorites/{$favorite->pokemon_id}");

        $response->assertStatus(204);
        
        $this->assertDatabaseMissing('favorites', [
            'id' => $favorite->id,
        ]);
    }

    public function test_cannot_add_favorite_without_authentication(): void
    {
        $response = $this->postJson('/api/favorites', [
            'pokemon_name' => 'pikachu',
        ]);

        $response->assertStatus(401);
    }

    public function test_user_can_list_their_favorites(): void
    {
        Favorite::create([
            'user_id' => $this->user->id,
            'pokemon_id' => 25,
            'pokemon_name' => 'pikachu',
        ]);

        Favorite::create([
            'user_id' => $this->user->id,
            'pokemon_id' => 1,
            'pokemon_name' => 'bulbasaur',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/favorites');

        $response->assertStatus(200);
        $response->assertJsonCount(2);
        $response->assertJsonFragment(['pokemon_name' => 'pikachu']);
        $response->assertJsonFragment(['pokemon_name' => 'bulbasaur']);
    }

    public function test_cannot_add_invalid_pokemon_as_favorite(): void
    {
        Http::fake([
            'https://pokeapi.co/api/v2/pokemon/invalidpokemon' => Http::response([], 404),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/favorites', [
            'pokemon_name' => 'invalidpokemon',
        ]);

        $response->assertStatus(500);
    }
}
