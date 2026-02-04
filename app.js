import http from "http";
import path from "path";
import { fileURLToPath } from "url";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

//import "./model/Admin SDK.js";
import { SockettyServer } from "./routes/allRoutes.js";
import ogRoutes from "./routes/ogRoutes.js";

dotenv.config();

/* ───────────────────────────────────────────── */
/* ESM __dirname FIX */
/* ───────────────────────────────────────────── */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ───────────────────────────────────────────── */
/* App Setup */
/* ───────────────────────────────────────────── */
const app = express();

/* Trust proxy (REQUIRED behind nginx/cloudflare) */
app.set("trust proxy", true);

/* ───────────────────────────────────────────── */
/* CORS (API-safe, OG does NOT depend on this) */
/* ───────────────────────────────────────────── */
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  }),
);

app.options("*", cors());

/* ───────────────────────────────────────────── */
/* Body Parsing */
/* ───────────────────────────────────────────── */
app.use(express.json());

/* ───────────────────────────────────────────── */
/* Static Files */
/* ───────────────────────────────────────────── */
app.use(express.static(path.join(__dirname, "public")));

/* ───────────────────────────────────────────── */
/* OG ROUTES — MUST BE EARLY */
/* ───────────────────────────────────────────── */
app.use("/og", ogRoutes);

/* ───────────────────────────────────────────── */
/* Default Page */
/* ───────────────────────────────────────────── */
app.get("/product/og", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "product.html"));
});

/* ───────────────────────────────────────────── */
/* HTTP + Socket.IO */
/* ───────────────────────────────────────────── */
const server = http.createServer(app);
const sockettyServer = new SockettyServer(server);
sockettyServer.start();

/* ───────────────────────────────────────────── */
/* Server Start (PRODUCTION SAFE) */
/* ───────────────────────────────────────────── */
const PORT = process.env.PORT || 3300;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
