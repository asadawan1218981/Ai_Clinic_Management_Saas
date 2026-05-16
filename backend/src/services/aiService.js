const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateDiagnosisAssist = async (patientHistory, currentSymptoms) => {
  logger.info('--- AI Service: generateDiagnosisAssist Initiated ---');
  logger.info(`Patient History Present: ${!!patientHistory}`);
  logger.info(`Current Symptoms: ${currentSymptoms}`);
  
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }

    // Using the recommended fast model
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `
      You are an AI medical assistant for doctors. Based on the following patient history and current symptoms, 
      provide a structured potential diagnosis list and recommended further tests. 
      Do NOT provide a definitive diagnosis, only possibilities to assist the doctor.
      
      Output your response exactly in this format using Markdown:
      **Possible Conditions:**
      [List of possible conditions]

      **Recommended Tests:**
      [List of tests]

      **Treatment Suggestions:**
      [List of treatments]

      **Clinical Notes:**
      [Any other relevant notes]

      **Patient-Friendly Explanation:**
      [Simple explanation of the potential issues]
      
      Patient History: ${patientHistory || 'None provided'}
      Current Symptoms: ${currentSymptoms}
    `;

    logger.debug('Sending Prompt to Gemini:', prompt);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    logger.info('Gemini AI Response received successfully');
    logger.debug('Gemini Output:', text);
    
    return text;
  } catch (error) {
    logger.error('Gemini AI Critical Error:', error.message);
    logger.error('Gemini AI Stack Trace:', error.stack);
    
    // Check if it's a known Gemini Error type to bubble up
    if (error.message.includes('API key not valid')) {
      throw new Error('Invalid Gemini API Key provided.');
    }
    if (error.message.includes('quota')) {
      throw new Error('Gemini API Quota exceeded.');
    }
    
    throw new Error(`AI Service Failed: ${error.message}`);
  }
};

const generatePatientExplanation = async (diagnosis, medications) => {
  logger.info('--- AI Service: generatePatientExplanation Initiated ---');
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `
      You are a friendly, empathetic medical assistant. Explain the following diagnosis and medications 
      to a patient in simple, easy-to-understand terms. Avoid medical jargon.

      Diagnosis: ${diagnosis}
      Medications: ${JSON.stringify(medications)}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    logger.error('Gemini AI Error in Patient Explanation:', error.message);
    throw new Error(`AI Service Patient Explanation Failed: ${error.message}`);
  }
};

module.exports = {
  generateDiagnosisAssist,
  generatePatientExplanation
};
