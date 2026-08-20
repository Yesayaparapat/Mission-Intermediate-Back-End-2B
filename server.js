import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import moviesRoutes from './routes/movieRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use('/posters', express.static(path.join(__dirname, 'public/posters')));
app.use('/upload', express.static(path.join(__dirname, 'upload')));

app.use('/api/auth', authRoutes);
app.use('/api/movies', moviesRoutes);
app.use('/api', uploadRoutes);
app.use('/', uploadRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});