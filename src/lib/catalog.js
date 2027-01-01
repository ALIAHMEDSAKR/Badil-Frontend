import { createContext, useContext } from "react";
import { categories } from "./market";

export const Catalog = createContext(categories);
export const useCategories = () => useContext(Catalog);
