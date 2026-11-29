import { createContext } from "react";

/** Where page titles render, inside the app's top bar. */
export const PageHeaderSlot = createContext<HTMLElement | null>(null);
