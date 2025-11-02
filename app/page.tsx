"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";

interface Movie {
  name: string;
  genre: string;
  year: string;
  run_time: string;
  tagline: string;
  rating: string;
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [suggestedMovie, setSuggestedMovie] = useState<Movie | null>(null);
  const [showMovieCard, setShowMovieCard] = useState<boolean>(false);

  useEffect(() => {
    const fetchMovies = async () => {
      const response = await fetch("/IMDBMovies.csv");
      const reader = response.body?.getReader();
      const result = await reader?.read();
      const decoder = new TextDecoder("utf-8");
      const csv = decoder.decode(result?.value);

      Papa.parse(csv, {
        header: true,
        complete: (results) => {
          const moviesData = results.data as Movie[];
          setMovies(moviesData);
          const allGenres = moviesData.reduce((acc: string[], movie) => {
            if (movie.genre) {
              const movieGenres = movie.genre.split(",").map(g => g.trim());
              return [...acc, ...movieGenres];
            }
            return acc;
          }, []);
          const uniqueGenres = [...new Set(allGenres)];
          setGenres(["Any", ...uniqueGenres]);
        },
      });
    };

    fetchMovies();
  }, []);

  const handleSuggestMovie = () => {
    setShowMovieCard(false); // Hide card to trigger exit animation
    setTimeout(() => {
      let moviesInGenre = movies;
      if (selectedGenre !== "Any") {
        moviesInGenre = movies.filter((movie) => {
          return movie.genre && movie.genre.includes(selectedGenre);
        });
      }

      if (moviesInGenre.length > 0) {
        const randomIndex = Math.floor(Math.random() * moviesInGenre.length);
        setSuggestedMovie(moviesInGenre[randomIndex]);
        setShowMovieCard(true); // Show card to trigger enter animation
      }
    }, 300); // Delay to allow exit animation to play
  };

  const getStarRating = (rating: string) => {
    const numRating = parseFloat(rating);
    if (isNaN(numRating)) return rating; // Return original if not a number

    const fullStars = Math.floor(numRating / 2); // Assuming 10 is max rating, so 5 stars
    const halfStar = numRating % 2 >= 1 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;

    return (
      "★".repeat(fullStars) +
      (halfStar ? "½" : "") +
      "☆".repeat(emptyStars)
    );
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white font-sans">
      <main className="flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-20">
        <div className="flex flex-col items-center gap-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/><line x1="17" y1="17" x2="22" y2="17"/></svg>
          <h1 className="text-4xl font-bold tracking-tight">
            What to Watch?
          </h1>
          <p className="text-lg text-gray-400">
            Select a genre and get a movie suggestion.
          </p>
        </div>

        <div className="flex w-full mt-8">
          {/* Left Column: Genre Selection */}
          <div className="w-1/2 pr-4">
            <div className="grid grid-cols-auto-fit-100 gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`h-10 px-3 text-sm rounded-lg font-semibold transition-colors ${selectedGenre === genre ? "bg-red-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
                  {genre}
                </button>
              ))}
            </div>
            <div className="flex flex-col items-center gap-4 mt-8">
              <button
                onClick={handleSuggestMovie}
                className="h-10 w-full rounded-lg bg-red-600 px-6 text-white font-semibold transition-transform hover:scale-105"
              >
                Suggest Movie
              </button>
            </div>
          </div>

          {/* Right Column: Movie Suggestion */}
          <div className="w-1/2 pl-4 flex items-center justify-center">
            {suggestedMovie ? (
              <div
                key={suggestedMovie.name} // Key to force re-render and re-trigger animation
                className={`w-full flex flex-col items-center justify-center gap-3 text-center p-6 bg-gray-800 rounded-lg transition-all duration-500 ease-out h-80 max-w-md ${showMovieCard ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
              >
                <h2 className="text-3xl font-bold text-white">
                  {suggestedMovie.name}
                </h2>
                <p className="text-base italic text-gray-500">
                  {suggestedMovie.tagline}
                </p>
                <p className="text-base text-gray-400">
                  Rating: {getStarRating(suggestedMovie.rating)} | Length: {suggestedMovie.run_time}
                </p>
                <p className="text-base text-gray-400">
                  {suggestedMovie.genre} - {suggestedMovie.year}
                </p>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(suggestedMovie.name + " " + suggestedMovie.year + " trailer")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 h-10 px-5 rounded-lg bg-blue-600 text-white font-semibold transition-transform hover:scale-105 flex items-center justify-center gap-2 text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-play-circle"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                  Watch Trailer
                </a>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-4 text-center p-6 bg-gray-800 rounded-lg h-80 max-w-md justify-center">
                <h3 className="text-2xl font-bold text-white mb-2">Ready for movie night?</h3>
                <p className="text-lg text-gray-400 max-w-xs leading-relaxed">
                  Select a genre
                </p>
                <p className="text-lg text-gray-400 max-w-xs leading-relaxed">
                  Then click Suggest Movie!
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="mt-8 mb-10 text-sm text-gray-500">
        <p>
          Information courtesy of IMDb (<a href="https://www.imdb.com" target="_blank" rel="noopener noreferrer" className="underline">https://www.imdb.com</a>).
          Used with permission.
        </p>
      </footer>
    </div>
  );
}
