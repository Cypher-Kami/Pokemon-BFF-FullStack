import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PokemonPage from '@/app/pokemon/page';
import { fetchPokemonPage, addFavorite, removeFavorite } from '@/services/pokemon.service';
import { useAuth } from '@/context/AuthContext';

jest.mock('@/services/pokemon.service');
jest.mock('@/context/AuthContext');
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));
jest.mock('@/components/Header', () => {
  return function MockHeader({ favoritesCount }: { favoritesCount: number }) {
    return <div data-testid="header">Favorites: {favoritesCount}</div>;
  };
});

const mockedFetchPokemonPage = fetchPokemonPage as jest.MockedFunction<typeof fetchPokemonPage>;
const mockedAddFavorite = addFavorite as jest.MockedFunction<typeof addFavorite>;
const mockedRemoveFavorite = removeFavorite as jest.MockedFunction<typeof removeFavorite>;
const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('PokemonPage', () => {
  const mockPokemons = [
    { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], image: 'url1' },
    { id: 25, name: 'pikachu', types: ['electric'], image: 'url2' },
    { id: 4, name: 'charmander', types: ['fire'], image: 'url3' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: { id: 1, email: 'test@test.com' },
      loading: false,
    } as any);
  });

  it('should render pokemon list after loading', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [1],
      hasMore: true,
      total: 150,
    });

    render(<PokemonPage />);

    expect(screen.getByText('Loading Pokémon...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    });

    expect(screen.getByText('pikachu')).toBeInTheDocument();
    expect(screen.getByText('charmander')).toBeInTheDocument();
  });

  it('should filter pokemons by name', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [],
      hasMore: false,
      total: 3,
    });

    render(<PokemonPage />);

    await waitFor(() => {
      expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('e.g. pikachu');
    fireEvent.change(searchInput, { target: { value: 'pika' } });

    expect(screen.queryByText('bulbasaur')).not.toBeInTheDocument();
    expect(screen.getByText('pikachu')).toBeInTheDocument();
    expect(screen.queryByText('charmander')).not.toBeInTheDocument();
  });

  it('should filter pokemons by type', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [],
      hasMore: false,
      total: 3,
    });

    render(<PokemonPage />);

    await waitFor(() => {
      expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    });

    const selects = screen.getAllByRole('combobox');
    const typeSelect = selects[0]; // El primer combobox es el de tipos
    fireEvent.change(typeSelect, { target: { value: 'electric' } });

    expect(screen.queryByText('bulbasaur')).not.toBeInTheDocument();
    expect(screen.getByText('pikachu')).toBeInTheDocument();
    expect(screen.queryByText('charmander')).not.toBeInTheDocument();
  });

  it('should toggle favorite when clicking star button', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [],
      hasMore: false,
      total: 3,
    });

    mockedAddFavorite.mockResolvedValueOnce({} as any);

    render(<PokemonPage />);

    await waitFor(() => {
      expect(screen.getByText('pikachu')).toBeInTheDocument();
    });

    const starButtons = screen.getAllByRole('button');
    const pikachuStarButton = starButtons.find(btn => 
      btn.closest('[class*="card"]')?.textContent?.includes('pikachu')
    );
    
    if (pikachuStarButton) {
      fireEvent.click(pikachuStarButton);
    }

    await waitFor(() => {
      expect(mockedAddFavorite).toHaveBeenCalledWith('pikachu');
    });
  });

  it('should show favorites only filter when user is logged in', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [1],
      hasMore: false,
      total: 3,
    });

    render(<PokemonPage />);

    await waitFor(() => {
      expect(screen.getByText('Show only favorites')).toBeInTheDocument();
    });
  });

  it('should filter to show only favorites when checkbox is checked', async () => {
    mockedFetchPokemonPage.mockResolvedValueOnce({
      pokemons: mockPokemons,
      favorites: [1],
      hasMore: false,
      total: 3,
    });

    render(<PokemonPage />);

    await waitFor(() => {
      expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    });

    const checkbox = screen.getByLabelText('Show only favorites');
    fireEvent.click(checkbox);

    expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    expect(screen.queryByText('pikachu')).not.toBeInTheDocument();
    expect(screen.queryByText('charmander')).not.toBeInTheDocument();
  });
});
