require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function run() {
  try {
    console.log('Testing Gemini API with Key:', process.env.GEMINI_API_KEY ? 'Present' : 'Missing');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    console.log('Trying gemini-1.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent('Say hello world');
    console.log('Response:', result.response.text());
  } catch (error) {
    console.error('Flash failed:', error.message);
    try {
      console.log('Trying gemini-pro...');
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent('Say hello world');
      console.log('Response:', result.response.text());
    } catch (e2) {
      console.error('Pro failed:', e2.message);
    }
  }
}

run();
