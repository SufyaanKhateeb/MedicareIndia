import { createContext, useContext } from "react";
import type { ApplicationState } from "./state";
// Keep context identity outside the component refresh boundary.
export const AppContext = createContext<ApplicationState | null>(null);
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("App provider missing");
  return value;
}
