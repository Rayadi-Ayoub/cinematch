const WEIGHTS = {
  movies: 0.4,
  genres: 0.25,
  actors: 0.2,
  years: 0.15,
}

function getOverlap(firstValues, secondValues) {
  const first = new Set(firstValues.filter(Boolean))
  const second = new Set(secondValues.filter(Boolean))
  const common = [...first].filter((value) => second.has(value))
  const union = new Set([...first, ...second])

  return {
    common,
    score: first.size && second.size ? (common.length / union.size) * 100 : 0,
  }
}

function getAverageYear(favorites) {
  const years = favorites
    .map((movie) => Number(movie.releaseDate?.slice(0, 4)))
    .filter((year) => Number.isFinite(year) && year > 0)

  return years.length
    ? years.reduce((total, year) => total + year, 0) / years.length
    : null
}

export function calculateCompatibility(currentFavorites, otherFavorites) {
  if (!currentFavorites.length || !otherFavorites.length) {
    return {
      score: 0,
      commonMovies: [],
      commonGenres: [],
      commonActors: [],
      yearDifference: null,
    }
  }

  const movies = getOverlap(
    currentFavorites.map((movie) => String(movie.id)),
    otherFavorites.map((movie) => String(movie.id)),
  )
  const genres = getOverlap(
    currentFavorites.flatMap((movie) => movie.genres || []),
    otherFavorites.flatMap((movie) => movie.genres || []),
  )
  const actors = getOverlap(
    currentFavorites.flatMap((movie) => movie.actors || []),
    otherFavorites.flatMap((movie) => movie.actors || []),
  )

  const currentYear = getAverageYear(currentFavorites)
  const otherYear = getAverageYear(otherFavorites)
  const yearDifference =
    currentYear === null || otherYear === null
      ? null
      : Math.abs(currentYear - otherYear)
  const yearScore =
    yearDifference === null ? 0 : Math.max(0, 100 - yearDifference * 10)

  const score =
    movies.score * WEIGHTS.movies +
    genres.score * WEIGHTS.genres +
    actors.score * WEIGHTS.actors +
    yearScore * WEIGHTS.years

  return {
    score: Math.round(score),
    commonMovies: movies.common,
    commonGenres: genres.common,
    commonActors: actors.common,
    yearDifference,
  }
}
