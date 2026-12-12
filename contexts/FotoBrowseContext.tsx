"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
export type DirectorySort =
  | "featured"
  | "rating"
  | "name-asc"
  | "name-desc"
  | "price-asc"
  | "price-desc";
type BrowseState = {
  query: string;
  setQuery: (value: string) => void;
  filtersOpen: boolean;
  setFiltersOpen: (value: boolean) => void;
  specialty: string;
  setSpecialty: (value: string) => void;
  sort: DirectorySort;
  setSort: (value: DirectorySort) => void;
  samplePhotos: boolean;
  setSamplePhotos: (value: boolean) => void;
};
const BrowseContext = createContext<BrowseState | null>(null);
export function FotoBrowseProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [sort, setSort] = useState<DirectorySort>("featured");
  const [samplePhotos, setSamplePhotos] = useState(false);
  return (
    <BrowseContext.Provider
      value={{
        query,
        setQuery,
        filtersOpen,
        setFiltersOpen,
        specialty,
        setSpecialty,
        sort,
        setSort,
        samplePhotos,
        setSamplePhotos,
      }}
    >
      {children}
    </BrowseContext.Provider>
  );
}
export function useFotoBrowse() {
  const value = useContext(BrowseContext);
  if (!value) throw new Error("FotoBrowseProvider is required");
  return value;
}
