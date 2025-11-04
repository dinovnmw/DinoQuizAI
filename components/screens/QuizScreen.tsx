import React, { useState, useEffect, useRef, useCallback } from 'react';
import { QuizConfig, QuizData, QuizAnswers, MultipleChoiceQuestion, EssayQuestion } from '../../types';
import Button from '../common/Button';
import Card from '../common/Card';

interface QuizScreenProps {
  config: QuizConfig;
  data: QuizData;
  onSubmit: (answers: QuizAnswers) => void;
}

const QuizScreen: React.FC<QuizScreenProps> = ({ config, data, onSubmit }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({
    multipleChoice: Array(data.multipleChoiceQuestions.length).fill(null),
    essay: Array(data.essayQuestions.length).fill(''),
  });
  const [timeLeft, setTimeLeft] = useState(config.timeLimit * 60);
  // FIX: Use ReturnType<typeof setInterval> for browser compatibility to resolve NodeJS namespace error.
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalMC = data.multipleChoiceQuestions.length;
  const totalEssay = data.essayQuestions.length;
  const totalQuestions = totalMC + totalEssay;

  const currentQuestion: MultipleChoiceQuestion | EssayQuestion | undefined =
    currentQuestionIndex < totalMC
      ? data.multipleChoiceQuestions[currentQuestionIndex]
      : data.essayQuestions[currentQuestionIndex - totalMC];
  
  const isMC = currentQuestionIndex < totalMC;

  const handleSubmit = useCallback((isAutoSubmit = false) => {
    // If timer is not active, it means quiz was already submitted.
    if (!timerRef.current) return;

    if (isAutoSubmit) {
      alert("Time is up! Your quiz will be submitted automatically.");
    }
    
    // Clear the timer and submit the answers.
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    onSubmit(answers);
  }, [answers, onSubmit]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      handleSubmit(true);
    }
  }, [timeLeft, handleSubmit]);

  const handleMCAnswer = (option: string) => {
    const newAnswers = [...answers.multipleChoice];
    newAnswers[currentQuestionIndex] = option;
    setAnswers({ ...answers, multipleChoice: newAnswers });
  };

  const handleEssayAnswer = (text: string) => {
    const essayIndex = currentQuestionIndex - totalMC;
    const newAnswers = [...answers.essay];
    newAnswers[essayIndex] = text;
    setAnswers({ ...answers, essay: newAnswers });
  };
  
  const goToNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const goToPrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">{config.fileName} Quiz</h2>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">{config.difficulty} | {totalQuestions} Questions</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">Time Left</p>
            <p className={`text-2xl font-bold ${timeLeft < 60 ? 'text-red-500' : ''}`}>
              {formatTime(timeLeft)}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4">
          <p className="text-sm font-semibold text-primary dark:text-dark-primary">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </p>
          <h3 className="text-2xl font-bold mt-1">{(currentQuestion as any).question}</h3>
        </div>

        {isMC && currentQuestion && (
          <div className="space-y-4">
            {(currentQuestion as MultipleChoiceQuestion).options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleMCAnswer(option)}
                className={`w-full text-left p-4 border rounded-lg transition-colors ${
                  answers.multipleChoice[currentQuestionIndex] === option
                    ? 'bg-primary/20 border-primary dark:bg-dark-primary/30 dark:border-dark-primary'
                    : 'bg-surface hover:bg-slate-100 dark:bg-dark-surface dark:hover:bg-slate-700 border-border dark:border-dark-border'
                }`}
              >
                <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span> {option}
              </button>
            ))}
          </div>
        )}

        {!isMC && currentQuestion && (
          <div>
            <textarea
              value={answers.essay[currentQuestionIndex - totalMC]}
              onChange={(e) => handleEssayAnswer(e.target.value)}
              rows={8}
              className="w-full p-3 border rounded-md bg-slate-100 dark:bg-slate-800 border-border dark:border-dark-border focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="Type your answer here..."
            />
          </div>
        )}

        <div className="mt-8 flex justify-between items-center">
          <Button onClick={goToPrev} disabled={currentQuestionIndex === 0} variant="secondary">
            Previous
          </Button>
          
          {currentQuestionIndex === totalQuestions - 1 ? (
             <Button onClick={() => handleSubmit()} size="lg">
                Submit Quiz
            </Button>
          ) : (
            <Button onClick={goToNext}>
              Next
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default QuizScreen;