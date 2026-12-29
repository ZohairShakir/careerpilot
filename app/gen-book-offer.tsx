"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { BookOffer } from "../lib/book-checkout";

type GenBookOfferContextValue = {
  selected: BookOffer;
  setSelected: (offer: BookOffer) => void;
};

const GenBookOfferContext = createContext<GenBookOfferContextValue | null>(null);

export function GenBookOfferProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<BookOffer>("solo");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("offer") === "two-books") setSelected("two-books");
  }, []);
  return <GenBookOfferContext.Provider value={{ selected, setSelected }}>{children}</GenBookOfferContext.Provider>;
}

export function useGenBookOffer() {
  const context = useContext(GenBookOfferContext);
  if (!context) throw new Error("Gen AI book offer must be used within its provider");
  return context;
}
