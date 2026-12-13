import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pillarsRouter from "./routes/pillars.js";
import { requireAuth } from "./middleware/requireAuth.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGINS || "http://localhost:5173,http://localhost:5174")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "BoopBoard API is running" });
});
app.use("/api/pillars", requireAuth, pillarsRouter);

const port = process.env.PORT || 3001;
app.listen(port, "0.0.0.0", () => {
  console.log(`BoopBoard API listening on port ${port}`);
});
