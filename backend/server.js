import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { pool, initializeDatabase } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = createApp(pool);
const frontendDist = path.resolve(__dirname, "../frontend/dist");

app.use(expressStaticFallback());

function expressStaticFallback() {
  return async (req, res, next) => {
    // API requests must reach their routes; non-API requests are served below.
    if (req.path.startsWith("/api")) return next();
    const express = (await import("express")).default;
    return express.static(frontendDist)(req, res, next);
  };
}

app.get("*", (req, res, next) => {
  res.sendFile(path.join(frontendDist, "index.html"), (error) => {
    if (error) next();
  });
});

const port = process.env.PORT || 5000;

initializeDatabase()
  .then(() => {
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exit(1);
  });
