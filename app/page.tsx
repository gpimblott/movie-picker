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
          setGenres(uniqueGenres);
        },
      });
    };

    fetchMovies();
  }, []);

  const handleSuggestMovie = () => {
    const moviesInGenre = movies.filter((movie) => {
      return movie.genre && movie.genre.includes(selectedGenre);
    });
    if (moviesInGenre.length > 0) {
      const randomIndex = Math.floor(Math.random() * moviesInGenre.length);
      setSuggestedMovie(moviesInGenre[randomIndex]);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white font-sans">
      <main className="flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-20 text-center">
        <div className="flex flex-col items-center gap-6">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
          <h1 className="text-5xl font-bold tracking-tight">
            What to Watch?
          </h1>
          <p className="text-xl text-gray-400">
            Select a genre and get a movie suggestion.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
          <select
            onChange={(e) => setSelectedGenre(e.target.value)}
            value={selectedGenre}
            className="h-12 w-full sm:w-64 rounded-lg bg-gray-800 border border-gray-700 px-5 text-white transition-colors focus:border-red-500 focus:ring-red-500"
          >
            <option value="" disabled>
              Select a genre
            </option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
          <button
            onClick={handleSuggestMovie}
            className="h-12 w-full sm:w-auto rounded-lg bg-red-600 px-8 text-white font-semibold transition-transform hover:scale-105"
          >
            Suggest Movie
          </button>
        </div>
        {suggestedMovie && (
          <div className="mt-12 flex flex-col items-center gap-4 text-center">
            <h2 className="text-4xl font-bold text-white">
              {suggestedMovie.name}
            </h2>
            <p className="text-lg text-gray-400">
              Rating: {suggestedMovie.rating}
            </p>
            <p className="text-lg text-gray-400">
              Length: {suggestedMovie.run_time}
            </p>
            <p className="text-xl italic text-gray-500 w-1/2 mx-auto text-center">
              {suggestedMovie.tagline}
            </p>
            <p className="text-lg text-gray-400">
              {suggestedMovie.genre} - {suggestedMovie.year}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
