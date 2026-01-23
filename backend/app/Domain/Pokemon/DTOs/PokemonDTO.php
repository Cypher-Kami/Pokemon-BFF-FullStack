<?php

namespace App\Domain\Pokemon\DTOs;

class PokemonDTO
{
    public static function fromApi(array $data): array
    {
        return [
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
