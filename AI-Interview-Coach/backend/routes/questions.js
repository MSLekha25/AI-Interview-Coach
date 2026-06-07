const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');

const { generateQuestions } = require('../services/ai');

// Generate Mock AI Questions
router.post('/generate', auth, async (req, res) => {
    try {
        const skillsResult = await pool.query('SELECT name, source FROM skills WHERE user_id = $1', [req.user.id]);
        const resumeSkills = skillsResult.rows.filter(s => s.source === 'Resume').map(s => s.name);
        const jdSkills = skillsResult.rows.filter(s => s.source === 'JD').map(s => s.name);
        
        // Fetch missing skills from analytics if available
        const analyticsResult = await pool.query('SELECT missing_skills FROM analysis_results WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [req.user.id]);
        let missingSkills = [];
        if (analyticsResult.rows.length > 0) {
            missingSkills = analyticsResult.rows[0].missing_skills || [];
        }

        console.log('Generating questions via Gemini...');
        const questionsToGenerate = await generateQuestions(resumeSkills, jdSkills, missingSkills);

        if (!questionsToGenerate || questionsToGenerate.length === 0) {
            return res.status(500).json({ error: 'Failed to generate questions' });
        }

        await pool.query('DELETE FROM questions WHERE user_id = $1', [req.user.id]);

        const inserted = [];
        for (let q of questionsToGenerate) {
            const result = await pool.query(
                'INSERT INTO questions (user_id, title, category, origin, difficulty, expected_answer) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
                [req.user.id, q.title, q.category || 'General', q.origin || 'JD', q.difficulty || 'Medium', q.expected_answer || '']
            );
            inserted.push(result.rows[0]);
        }

        res.json({ message: 'Questions generated via Gemini', questions: inserted });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/', auth, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM questions WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const result = await pool.query(
            'UPDATE questions SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
            [status, id, req.user.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM questions WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        res.json({ message: 'Question deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
