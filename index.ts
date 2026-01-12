console.log("FILE STARTED");

const express = require("express");
const path = require("path");
const pug = require("pug");
const { createServer: createViteServer } = require("vite");

async function start() {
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


  app.use((req:any, res:any) => {
    res.status(404).send("No hay rutas disponibles");
  });

  app.listen(3000, () => {
    console.log("Express + Vite running on http://localhost:3000");
  });
}

start();
