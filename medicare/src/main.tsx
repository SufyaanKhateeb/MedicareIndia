import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import "./styles.css";
function ErrorFallback() {
  return (
    <main className="section not-found">
      <h1>A small interruption.</h1>
      <p>Reload the application to pick up your saved plans.</p>
      <a className="button" href="/">
        Return to MedicareIndia
      </a>
    </main>
  );
}
const router = createBrowserRouter([
  { path: "*", element: <App />, errorElement: <ErrorFallback /> },
]);
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
