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
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/><line x1="17" y1="17" x2="22" y2="17"/></svg>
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
          <div className="mt-12 flex flex-col items-center gap-4 text-center px-4 sm:px-20">
            <h2 className="text-4xl font-bold text-white">
              {suggestedMovie.name}
            </h2>
            <p className="text-xl italic text-gray-500">
              {suggestedMovie.tagline}
            </p>
            <p className="text-lg text-gray-400">
              Rating: {suggestedMovie.rating} | Length: {suggestedMovie.run_time}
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
