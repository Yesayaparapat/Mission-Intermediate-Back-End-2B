import express from 'express';
import { movies, movie , createMovie, updateMovie, deleteMovie } from '../controllers/authController.js';

const router = express.Router();

router.get('/', movies);
router.get('/:id', movie);
router.post('/', createMovie);
router.put('/:id', updateMovie);
router.delete('/:id', deleteMovie);

export default router;