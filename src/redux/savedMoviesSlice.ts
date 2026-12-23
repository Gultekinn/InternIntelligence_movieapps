import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import type { Movie } from "@/components/movies";
import type { Dispatch } from "@reduxjs/toolkit";

interface SavedMoviesState {
  savedMovies: Movie[];
}

const initialState: SavedMoviesState = {
  savedMovies: [], 
};

const savedMoviesSlice = createSlice({
  name: "savedMovies",
  initialState,
  reducers: {
    setSavedMovies: (state, action: PayloadAction<Movie[]>) => {
      state.savedMovies = action.payload;
    },
    addMovie: (state, action: PayloadAction<Movie>) => {
      state.savedMovies.push(action.payload);
      if (typeof window !== "undefined") {
        localStorage.setItem("savedMovies", JSON.stringify(state.savedMovies));
      }
    },
    removeMovie: (state, action: PayloadAction<number | Pick<Movie, "id" | "tv">>) => {
      const target = typeof action.payload === "number" ? {id: action.payload, tv:false} : action.payload;
      state.savedMovies = state.savedMovies.filter(
        (movie) => movie.id !== target.id || !!movie.tv !== !!target.tv
      );
      if (typeof window !== "undefined") {
        localStorage.setItem("savedMovies", JSON.stringify(state.savedMovies));
      }
    },
  },
});

export const loadSavedMovies = () => (dispatch: Dispatch) => {
  if (typeof window !== "undefined") {
    const savedMovies = JSON.parse(localStorage.getItem("savedMovies") || "[]");
    dispatch(setSavedMovies(savedMovies));
  }
};

export const { addMovie, removeMovie, setSavedMovies } = savedMoviesSlice.actions;
export default savedMoviesSlice.reducer;
