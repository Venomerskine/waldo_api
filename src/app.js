import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import gameRoutes from './routes/game.routes.js'
import userRoutes from './routes/user.routes.js'
import { fileURLToPath } from "node:url";
import path from "node:path";
import cookieParser from "cookie-parser"

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(
  "/images",
  express.static(path.join(__dirname, "public", "images"))
)

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'https://waldo-nine.vercel.app/'],
  allowedHeaders: ['Authorization', 'Content-Type', 'x-guest-token'], credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())
app.use(helmet());
app.use(morgan("dev"));


app.use('/api/games', gameRoutes)
app.use('/api/user', userRoutes)

export default app;