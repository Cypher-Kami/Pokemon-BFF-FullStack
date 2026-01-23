import { addFavorite, removeFavorite, fetchPokemonPage } from '@/services/pokemon.service';

jest.mock('@/services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

import api from '@/services/api';
const mockedApi = api as jest.Mocked<typeof api>;

describe('Pokemon Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchPokemonPage', () => {
    it('should fetch pokemon page with limit and offset', async () => {
      const mockResponse = {
        data: {
          pokemons: [
            { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], image: 'url1' },
            { id: 2, name: 'ivysaur', types: ['grass', 'poison'], image: 'url2' },
          ],
          favorites: [1],
          hasMore: true,
          total: 1302,
        },
      };

      mockedApi.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchPokemonPage(30, 0);

      expect(mockedApi.get).toHaveBeenCalledWith('/pokemon', {
        params: { limit: 30, offset: 0 },
      });
      expect(result.pokemons).toHaveLength(2);
      expect(result.favorites).toEqual([1]);
      expect(result.hasMore).toBe(true);
    });

    it('should handle errors gracefully', async () => {
      mockedApi.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(fetchPokemonPage(30, 0)).rejects.toThrow('Network error');
    });
  });

  describe('addFavorite', () => {
    it('should add a pokemon to favorites', async () => {
      const mockResponse = {
        data: { id: 1, pokemon_id: 25, pokemon_name: 'pikachu' },
      };

      mockedApi.post.mockResolvedValueOnce(mockResponse);

      const result = await addFavorite('pikachu');

      expect(mockedApi.post).toHaveBeenCalledWith('/favorites', {
        pokemon_name: 'pikachu',
      });
      expect(result.pokemon_name).toBe('pikachu');
    });
  });

  describe('removeFavorite', () => {
    it('should remove a pokemon from favorites', async () => {
      mockedApi.delete.mockResolvedValueOnce({ data: {} });

      await removeFavorite(25);

      expect(mockedApi.delete).toHaveBeenCalledWith('/favorites/25');
    });
  });
});
