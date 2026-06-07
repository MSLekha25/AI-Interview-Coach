const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');

const { analyzeMatch } = require('../services/ai');

// GET /api/analytics
router.get('/', auth, async (req, res) => {
    try {
        const analysisQuery = await pool.query('SELECT * FROM analysis_results WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [req.user.id]);
        
        let matchScore = 0;
        let matched = [];
        let missing = [];

        if (analysisQuery.rows.length > 0) {
            matchScore = analysisQuery.rows[0].match_score;
            matched = analysisQuery.rows[0].matched_skills || [];
            missing = analysisQuery.rows[0].missing_skills || [];
        }

        const data = {
            questionStatus: {
                learned: 0,
                revision: 0,
                pending: 0
            },
            skillCoverage: {
                strong: matched,
                weak: missing
            },
            matchScore: matchScore
        };
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST /api/analytics/analyze
router.post('/analyze', auth, async (req, res) => {
    try {
        // Fetch Resume Skills
        const resumeSkillsQuery = await pool.query('SELECT name FROM skills WHERE user_id = $1 AND source = $2', [req.user.id, 'Resume']);
        const resumeSkills = resumeSkillsQuery.rows.map(row => row.name);

        // Fetch JD Skills
        const jdSkillsQuery = await pool.query('SELECT name FROM skills WHERE user_id = $1 AND source = $2', [req.user.id, 'JD']);
        const jdSkills = jdSkillsQuery.rows.map(row => row.name);

        if (resumeSkills.length === 0 || jdSkills.length === 0) {
            return res.status(400).json({ error: 'Please upload both Resume and Job Description first.' });
        }

        // Call AI Engine
        console.log('Calling Gemini AI to analyze match...');
        const analysis = await analyzeMatch(resumeSkills, jdSkills);

        // Store Results
        const result = await pool.query(
            'INSERT INTO analysis_results (user_id, match_score, matched_skills, missing_skills) VALUES ($1, $2, $3, $4) RETURNING *',
            [req.user.id, analysis.score, analysis.matched, analysis.missing]
        );

        res.json({ message: 'Analysis complete', result: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
