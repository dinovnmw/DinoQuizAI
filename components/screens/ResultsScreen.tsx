import React, { useState, useEffect } from 'react';
import { QuizConfig, QuizData, QuizAnswers, MultipleChoiceQuestion } from '../../types';
import { GoogleGenAI, Type } from "@google/genai";
import Button from '../common/Button';
import Card from '../common/Card';
import Spinner from '../common/Spinner';

interface ResultsScreenProps {
  config: QuizConfig;
  data: QuizData;
  answers: QuizAnswers;
  docText: string;
  onRestart: () => void;
}

// FIX: Initialize GoogleGenAI with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const gradeEssays = async (
    docText: string,
    questions: { question: string, answer: string }[]
): Promise<string[]> => {

    const essayGradingSchema = {
        type: Type.OBJECT,
        properties: {
            feedback: {
                type: Type.ARRAY,
                description: "An array of feedback strings, one for each essay answer.",
                items: {
                    type: Type.STRING,
                    description: "Detailed feedback for the student's answer based on the document content. Explain what was right, what was wrong, and what could be improved."
                }
            }
        },
        required: ["feedback"]
    };

    const prompt = `
        You are an expert teacher. Based on the provided document content, please grade the following student's essay answers.
        For each question and answer pair, provide constructive feedback. The feedback should be based on the accuracy and completeness of the answer relative to the document content.

        Document Content:
        ---
        ${docText}
        ---

        Student's Questions and Answers:
        ---
        ${JSON.stringify(questions, null, 2)}
        ---

        Provide your feedback as a JSON object.
    `;

    try {
        // FIX: Use ai.models.generateContent to grade the essays.
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: essayGradingSchema,
            },
        });

        // FIX: Extract the text and parse it as JSON.
        const jsonText = response.text;
        const result = JSON.parse(jsonText);
        
        if (!result.feedback || !Array.isArray(result.feedback) || result.feedback.length !== questions.length) {
            throw new Error("Invalid feedback format received from API.");
        }
        
        return result.feedback;

    } catch (error) {
        console.error("Error grading essays:", error);
        return questions.map(() => "Could not generate feedback for this answer.");
    }
}


const ResultsScreen: React.FC<ResultsScreenProps> = ({ config, data, answers, docText, onRestart }) => {
    const [essayFeedback, setEssayFeedback] = useState<string[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(data.essayQuestions.length > 0);

    useEffect(() => {
        if (data.essayQuestions.length > 0) {
            const essaysToGrade = data.essayQuestions.map((q, i) => ({
                question: q.question,
                answer: answers.essay[i]
            }));
            gradeEssays(docText, essaysToGrade).then(feedback => {
                setEssayFeedback(feedback);
                setIsLoading(false);
            });
        }
    }, [data, answers, docText]);


    const calculateScore = () => {
        let correct = 0;
        data.multipleChoiceQuestions.forEach((q, i) => {
            if (q.answer === answers.multipleChoice[i]) {
                correct++;
            }
        });
        return correct;
    };

    const score = calculateScore();
    const totalMC = data.multipleChoiceQuestions.length;
    const percentage = totalMC > 0 ? Math.round((score / totalMC) * 100) : 100;

    const getMCFeedbackColor = (question: MultipleChoiceQuestion, selectedOption: string | null) => {
        if (selectedOption === question.answer) return 'text-green-600 dark:text-green-400';
        return 'text-red-600 dark:text-red-400';
    }

    const getMCBorderColor = (question: MultipleChoiceQuestion, selectedOption: string | null, currentOption: string) => {
        if (currentOption === question.answer) {
            return 'border-green-500 bg-green-50 dark:bg-green-900/30';
        }
        if (currentOption === selectedOption && selectedOption !== question.answer) {
             return 'border-red-500 bg-red-50 dark:bg-red-900/30';
        }
        return 'border-border dark:border-dark-border';
    }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="text-center mb-8">
        <h2 className="text-4xl font-bold font-display">Quiz Results</h2>
        <p className="text-lg text-text-secondary dark:text-dark-text-secondary mt-2">
          Here's how you did on the "{config.fileName}" quiz.
        </p>
        {totalMC > 0 && (
            <div className="mt-6">
                <p className="text-6xl font-bold text-primary dark:text-dark-primary">{percentage}%</p>
                <p className="text-xl mt-2">You answered {score} out of {totalMC} multiple-choice questions correctly.</p>
            </div>
        )}
        <Button onClick={onRestart} size="lg" className="mt-8">
          Take Another Quiz
        </Button>
      </Card>

      <div className="space-y-6">
        {data.multipleChoiceQuestions.length > 0 && (
            <Card>
                <h3 className="text-2xl font-bold mb-4">Multiple Choice Review</h3>
                {data.multipleChoiceQuestions.map((q, i) => (
                    <div key={i} className="mb-6 pb-6 border-b border-border dark:border-dark-border last:border-b-0 last:pb-0">
                        <p className="font-semibold">{i + 1}. {q.question}</p>
                        <p className={`text-sm mt-2 font-medium ${getMCFeedbackColor(q, answers.multipleChoice[i])}`}>
                            Your answer: {answers.multipleChoice[i] || 'Not answered'}
                            {answers.multipleChoice[i] !== q.answer && ` | Correct answer: ${q.answer}`}
                        </p>
                        <div className="mt-3 space-y-2">
                            {q.options.map((option, optIndex) => (
                                <div key={optIndex} className={`p-3 border-2 rounded-md text-sm ${getMCBorderColor(q, answers.multipleChoice[i], option)}`}>
                                    {option}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </Card>
        )}

        {data.essayQuestions.length > 0 && (
             <Card>
                <h3 className="text-2xl font-bold mb-4">Essay Question Review</h3>
                {isLoading ? (
                    <div className="flex justify-center items-center h-40">
                        <Spinner text="Grading your essays..." />
                    </div>
                ) : (
                    data.essayQuestions.map((q, i) => (
                        <div key={i} className="mb-6 pb-6 border-b border-border dark:border-dark-border last:border-b-0 last:pb-0">
                            <p className="font-semibold">{i + 1}. {q.question}</p>
                            <div className="mt-3 p-4 bg-slate-100 dark:bg-slate-800 rounded-md">
                                <p className="font-semibold text-sm text-text-secondary dark:text-dark-text-secondary">Your Answer:</p>
                                <p className="mt-1 whitespace-pre-wrap">{answers.essay[i] || "Not answered"}</p>
                            </div>
                             <div className="mt-3 p-4 bg-primary/10 dark:bg-dark-primary/20 border-l-4 border-primary dark:border-dark-primary rounded-md">
                                <p className="font-semibold text-sm text-primary dark:text-dark-primary">AI Feedback:</p>
                                <p className="mt-1">{essayFeedback?.[i]}</p>
                            </div>
                        </div>
                    ))
                )}
            </Card>
        )}
      </div>
    </div>
  );
};

export default ResultsScreen;
