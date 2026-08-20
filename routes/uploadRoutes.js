import express from 'express';
import upload from '../services/uploadService.js';

const router = express.Router();

router.post('/upload', (req, res) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'Tidak ada file yang diunggah!' });
        }

        const fileUrl = `/upload/${req.file.filename}`;

        return res.status(200).json({
            message: 'File berhasil diunggah!',
            fileName: req.file.filename,
            fileUrl: fileUrl
        });
    });
});

export default router;
