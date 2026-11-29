const API_URL = 'https://api.themoviedb.org/3'
const IMAGE_URL = 'https://image.tmdb.org/t/p'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY

function normalizeMovie(movie) {
  return {
    id: movie.id,
    title: movie.title || movie.name || 'Untitled',
    overview: movie.overview || 'No overview available.',
    posterPath: movie.poster_path || movie.posterPath || null,
    backdropPath: movie.backdrop_path || movie.backdropPath || null,
    releaseDate: movie.release_date || movie.releaseDate || '',
    voteAverage: movie.vote_average ?? movie.voteAverage ?? 0,
    genres: movie.genres?.map((genre) => genre.name || genre) || [],
    actors:
      movie.credits?.cast?.slice(0, 10).map((actor) => actor.name) ||
      movie.actors ||
      [],
  }
}

async function request(path, parameters = {}) {
  if (!API_KEY) {
    throw new Error('Add VITE_TMDB_API_KEY to your .env.local file.')
  }

  const url = new URL(`${API_URL}${path}`)
  url.searchParams.set('api_key', API_KEY)
  url.searchParams.set('language', 'en-US')
  Object.entries(parameters).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })

  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.status_message || 'Unable to load movies from TMDB.')
  }
  return data
}

export async function getPopularMovies() {
  const data = await request('/movie/popular')
  return data.results.map(normalizeMovie)
}

export async function searchMovies(query) {
  const data = await request('/search/movie', {
    query: query.trim(),
    include_adult: 'false',
  })
  return data.results.map(normalizeMovie)
}

export async function getMovieDetails(movieId) {
  const movie = await request(`/movie/${movieId}`, {
    append_to_response: 'credits',
  })
  return normalizeMovie(movie)
}

export function getPosterUrl(path, size = 'w500') {
  return path ? `${IMAGE_URL}/${size}${path}` : '/no-poster.svg'
}
