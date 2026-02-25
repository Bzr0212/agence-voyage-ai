import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import tripRouter from "./routes/trip.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(
  cors({
    origin: "http://localhost:5173", // Vite
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "agence-voyage-api" });
});

app.use("/api/trip", tripRouter);

app.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
});