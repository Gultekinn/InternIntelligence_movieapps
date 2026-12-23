"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { loadSavedMovies } from "./savedMoviesSlice";

export function Providers({ children }: { children: React.ReactNode }) {
  const [serverState] = useState(store.getState);
  useEffect(() => {
    store.dispatch(loadSavedMovies());
  }, []);
  return <Provider store={store} serverState={serverState}>{children}</Provider>;
}
