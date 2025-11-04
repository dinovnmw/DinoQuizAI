import { GoogleGenAI, Type } from "@google/genai";
import { QuizData, Difficulty, Language } from '../types';

// FIX: Initialize GoogleGenAI with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const quizSchema = {
  type: Type.OBJECT,
  properties: {
    multipleChoiceQuestions: {
      type: Type.ARRAY,
      description: "An array of multiple-choice questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The question text."
          },
          options: {
            type: Type.ARRAY,
            description: "An array of 4 possible answers.",
            items: { type: Type.STRING }
          },
          answer: {
            type: Type.STRING,
            description: "The correct answer from the options."
          }
        },
        required: ["question", "options", "answer"]
      }
    },
    essayQuestions: {
      type: Type.ARRAY,
      description: "An array of essay questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The essay question text."
          }
        },
        required: ["question"]
      }
    }
  },
  required: ["multipleChoiceQuestions", "essayQuestions"]
};

export const generateQuizFromContent = async (
  content: string,
  difficulty: Difficulty,
  numMultipleChoice: number,
  numEssay: number,
  language: Language
): Promise<QuizData> => {
  const langInstruction = language === 'vi' ? 'The quiz must be in Vietnamese.' : 'The quiz must be in English.';

  const prompt = `
    Based on the following document, please generate a quiz.
    The quiz should have ${numMultipleChoice} multiple-choice questions and ${numEssay} essay questions.
    The difficulty of the quiz should be: ${difficulty}.
    Each multiple-choice question must have exactly 4 options. One of the options must be the correct answer.
    ${langInstruction}

    Document content:
    ---
    ${content.substring(0, 100000)} 
    ---
  `;

  try {
    // FIX: Use ai.models.generateContent to generate the quiz.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
      },
    });

    // FIX: Extract the text and parse it as JSON.
    const jsonText = response.text;
    const quizData: QuizData = JSON.parse(jsonText);

    // Basic validation
    if (!quizData.multipleChoiceQuestions || !quizData.essayQuestions) {
        throw new Error("Invalid quiz data format received from API.");
    }

    return quizData;
  } catch (error) {
    console.error("Error generating quiz with Gemini API:", error);
    throw new Error("Failed to generate the quiz. The AI model might be overloaded. Please try again later.");
  }
};
