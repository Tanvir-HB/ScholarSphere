const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

exports.sendMessage = async (req, res) => {
    try {
        const user = req.user;
        
        // Ensure user is enrolled in at least one course
        if (!user || user.role !== 'student' || !user.purchasedCourses || user.purchasedCourses.length === 0) {
            return res.status(403).json({ success: false, message: 'Access denied. You must be enrolled in at least one course to use ScholarSphere AI.' });
        }

        const { message, chatHistory } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }

        // Format history for Gemini SDK
        // In the @google/genai SDK, contents should be an array of { role: 'user' | 'model', parts: [{ text: '...' }] }
        const history = chatHistory ? chatHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        })) : [];

        // Add the system prompt logic
        // For gemini-2.5-flash, we can pass systemInstruction
        
        // Prepare context
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [...history, { role: 'user', parts: [{ text: message }] }],
            config: {
                systemInstruction: "You are ScholarSphere AI, a helpful, encouraging, and knowledgeable educational assistant for the ScholarSphere platform. You help students with HSC Biology, Physics, Chemistry, Math, and ICT. Be concise unless asked for a detailed explanation. Always respond in the language the student uses (Bangla or English). Respond with markdown formatting.",
                temperature: 0.7,
            }
        });

        res.status(200).json({
            success: true,
            reply: response.text
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({ success: false, message: 'ScholarSphere AI is currently unavailable. Please try again later.' });
    }
};
