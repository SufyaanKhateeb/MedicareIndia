import type { Express } from "express";
import {
  hospitals,
  doctors,
  treatments,
  resources,
} from "../shared/catalog.js";

export function servePages(app: Express, documentPath: string) {
  app.get("/{*path}", (req, res) => {
    const parts = req.path.split("/").filter(Boolean);
    const collection = { hospitals, doctors, treatments, resources }[parts[0]];
    const known =
      /^\/$|^\/(hospitals|doctors|treatments|stays|resources|journey|saved|account|about|privacy)\/?$/.test(
        req.path,
      ) ||
      (parts.length === 2 && collection?.some((r) => r.id === parts[1]));
    res.status(known ? 200 : 404).sendFile(documentPath);
  });
}
