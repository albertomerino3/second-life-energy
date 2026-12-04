import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";

import apiRouter from "./routes/index.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

export const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));
app.use("/images", express.static(fileURLToPath(new URL("../public/images/", import.meta.url))));

app.get("/", (req, res) => {
  res.json({
    message: "API working",
  });
});

app.use("/api", apiRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);