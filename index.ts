import express from "express";
import path from "path";
import pug from "pug";
import { createServer as createViteServer } from "vite";

console.log("FILE STARTED");

async function start(): Promise<void> {
  const app = express();

  console.log("Starting Vite...");
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "custom",
  });

  app.use(vite.middlewares);

  app.set("view engine", "pug");
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/", async (req, res) => {
    const html = pug.renderFile("views/index.pug");
    const transformed = await vite.transformIndexHtml(req.originalUrl, html);
    res.status(200).set({ "Content-Type": "text/html" }).end(transformed);
  });


  app.use((req, res) => {
    res.status(404).send("No hay rutas disponibles");
  });

  app.listen(3000, () => {
    console.log("Express + Vite running on http://localhost:3000");
  });
}

start();
