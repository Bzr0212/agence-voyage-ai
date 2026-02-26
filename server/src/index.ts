import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import tripRouter from "./routes/trip.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "agence-voyage-api" });
});

app.use("/api/trip", tripRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("❌ API error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal Server Error",
    });
  }
);

app.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
});