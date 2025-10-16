import express from "express";
import router from "./routes/gifts.js";
import "./config/dotenv.js";
import cors from "cors";

const app = express();

// ✅ CORS: only allow frontend origin (local or Netlify)
const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: allowedOrigin,
  })
);

app.use(express.json());

// ✅ Routes
app.get("/", (req, res) => {
  res
    .status(200)
    .send(
      '<h1 style="text-align: center; margin-top: 50px;">UnEarthed API</h1>' +
        '<h2 style="text-align: center; margin-top: 50px;">This machine serves the API, routes, and database operations for the UnEarthed app.</h2>'
    );
});

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/gifts", router);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
