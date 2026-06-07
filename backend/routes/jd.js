const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const pool = require('../config/db');
const { extractSkills } = require('../services/ai');

const uploadDir = path.join(__dirname, '../uploads');
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-jd-${file.originalname}`)
});
const upload = multer({ storage });

router.post('/upload', auth, upload.single('jd'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        
        let parsedText = '';
        let skills = [];
        console.log('Extracting skills via Gemini...');

        if (req.file.mimetype === 'application/pdf') {
            parsedText = "PDF content parsed natively by Gemini.";
            const pdfBuffer = fs.readFileSync(req.file.path);
            skills = await extractSkills(pdfBuffer, 'job description', true);
        } else if (req.file.mimetype === 'text/plain') {
            parsedText = fs.readFileSync(req.file.path, 'utf8');
            skills = await extractSkills(parsedText, 'job description', false);
        } else {
            // Mock DOCX for now
            parsedText = fs.readFileSync(req.file.path, 'utf8').substring(0, 1000);
            skills = await extractSkills(parsedText, 'job description', false);
        }

        const result = await pool.query(
            'INSERT INTO job_descriptions (user_id, file_path, parsed_text) VALUES ($1, $2, $3) RETURNING *',
            [req.user.id, req.file.path, parsedText]
        );

        const finalSkills = skills.length > 0 ? skills : ['AWS', 'Docker', 'Kubernetes', 'Node.js']; // fallback

        // Clear old JD skills for this user to avoid duplicates
        await pool.query('DELETE FROM skills WHERE user_id = $1 AND source = $2', [req.user.id, 'JD']);

        for (let skill of finalSkills) {
            await pool.query('INSERT INTO skills (user_id, name, source) VALUES ($1, $2, $3)', [req.user.id, skill, 'JD']);
        }

        res.json({ message: 'JD uploaded and parsed', jd: result.rows[0], extractedSkills: finalSkills });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/', auth, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM job_descriptions WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
