const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function extractSkills(content, type = 'resume', isPdf = false) {
    try {
        const promptText = `Extract a comprehensive list of technical skills, frameworks, databases, and tools from the following ${type}. Return ONLY a JSON array of strings. No markdown, no explanation, no other text.`;
        
        let contents;
        if (isPdf) {
            contents = [
                {
                    inlineData: {
                        data: content.toString('base64'),
                        mimeType: 'application/pdf'
                    }
                },
                promptText
            ];
        } else {
            contents = `${promptText}\n\nText:\n${content}`;
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                responseMimeType: 'application/json',
            }
        });
        
        let output = response.text;
        
        try {
            const skills = JSON.parse(output);
            return Array.isArray(skills) ? skills : [];
        } catch (e) {
            console.error('Failed to parse Gemini response as JSON:', output);
            throw new Error('Failed to parse AI response');
        }
    } catch (error) {
        console.error('Gemini API Error:', error);
        throw error;
    }
}

async function analyzeMatch(resumeSkills, jdSkills) {
    try {
        const prompt = `Compare the following Resume Skills with the Job Description (JD) Skills.
        Return ONLY a JSON object with three keys:
        - "score": an integer from 0 to 100 representing the match percentage
        - "matched": an array of strings (skills present in both)
        - "missing": an array of strings (skills present in JD but missing in Resume)
        
        Resume Skills: ${JSON.stringify(resumeSkills)}
        JD Skills: ${JSON.stringify(jdSkills)}`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
            }
        });
        
        let output = response.text;
        
        try {
            return JSON.parse(output);
        } catch (e) {
            console.error('Failed to parse Gemini Match analysis:', output);
            throw new Error('Failed to parse AI response');
        }
    } catch (error) {
        console.error('Gemini API Error in analyzeMatch:', error);
        throw error;
    }
}

async function generateQuestions(resumeSkills, jdSkills, missingSkills) {
    try {
        const prompt = `You are an expert technical interviewer. Based on the candidate's Resume Skills, the Job Description (JD) Skills, and the Missing Skills, generate exactly 10 interview questions.
        
        Categorize each question appropriately (e.g., "Frontend", "Backend", "System Design", "Cloud").
        Specify an origin for each question based on why it's asked (e.g., "Resume", "JD", "Missing Skill").
        Specify a difficulty level ("Easy", "Medium", "Hard").
        
        Return ONLY a JSON array of objects with the following keys:
        - "title": The question text
        - "category": The category
        - "origin": The origin
        - "difficulty": The difficulty
        - "expected_answer": A highly precise, perfect, and strictly relevant answer formatted EXACTLY with these sections (use markdown formatting for the section headers):
          "**Concept Definition:** What it is and when it is used.
           **Pros and Cons:** Trade-offs of this approach.
           **Real-world Application:** How to apply it or when to choose it over alternatives.
           **Sample Answer:** A precise, detailed ideal answer written entirely in the FIRST PERSON (e.g., 'I have used...').
           **Short 1-Minute Version:** A highly condensed, punchy version of the sample answer, also in the FIRST PERSON."
        
        Resume Skills: ${JSON.stringify(resumeSkills)}
        JD Skills: ${JSON.stringify(jdSkills)}
        Missing Skills: ${JSON.stringify(missingSkills)}`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
            }
        });
        
        let output = response.text;
        
        try {
            return JSON.parse(output);
        } catch (e) {
            console.error('Failed to parse Gemini Questions:', output);
            throw new Error('Failed to parse AI response');
        }
    } catch (error) {
        console.error('Gemini API Error in generateQuestions:', error);
        throw error;
    }
}

module.exports = {
    extractSkills,
    analyzeMatch,
    generateQuestions
};
