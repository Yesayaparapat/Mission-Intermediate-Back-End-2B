import express from 'express';
import { movies, movie, createMovie, updateMovie, deleteMovie, updateMoviePoster } from '../controllers/authController.js';
import verifyToken from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, movies);
router.get('/:id', verifyToken, movie);
router.post('/', verifyToken, createMovie);
router.put('/:id', verifyToken, updateMovie);
router.delete('/:id', verifyToken, deleteMovie);
router.patch('/:id/poster', verifyToken, updateMoviePoster);

export default router;