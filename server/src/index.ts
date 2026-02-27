import express from "express";
import cors from "cors";
import "dotenv/config";
import tripRouter from "./routes/trip.ts";
import tripsRouter from "./routes/trips.ts";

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

app.use("/api/trip", tripsRouter);      
app.use("/api/trips", tripsRouter);  
app.use("/api/trip-mock", tripRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
});