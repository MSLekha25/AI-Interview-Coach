const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');

router.post('/start', auth, async (req, res) => {
    try {
        const { difficulty, total_questions } = req.body;
        const result = await pool.query(
            'INSERT INTO mock_interviews (user_id, difficulty, total_questions) VALUES ($1, $2, $3) RETURNING *',
            [req.user.id, difficulty, total_questions]
        );
        res.json({ message: 'Mock interview started', session: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

router.post('/submit', auth, async (req, res) => {
    try {
        const { interview_id, question_id, user_answer } = req.body;
        
        // Mock AI Evaluation
        const accuracy_score = Math.floor(Math.random() * 40) + 60; // Random 60-100
        const feedback = "Good attempt. You covered the main points but missed some edge cases.";

        const result = await pool.query(
            'INSERT INTO mock_answers (interview_id, question_id, user_answer, accuracy_score, feedback) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [interview_id, question_id, user_answer, accuracy_score, feedback]
        );
        res.json({ evaluation: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/history', auth, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM mock_interviews WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
