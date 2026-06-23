import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import moviesRoutes from './routes/movieRoutes.js';

dotenv.config();

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/movies', moviesRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`); // ✅ tulis full URL-nya
});