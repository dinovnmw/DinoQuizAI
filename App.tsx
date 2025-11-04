import React, { useState, useCallback } from 'react';
import { useTheme } from './hooks/useTheme';
import { QuizConfig, QuizData, QuizAnswers, Language } from './types';

import Header from './components/common/Header';
import SetupScreen from './components/screens/SetupScreen';
import QuizScreen from './components/screens/QuizScreen';
import ResultsScreen from './components/screens/ResultsScreen';

type GameState = 'setup' | 'quiz' | 'results';

const translations = {
  en: {
    appName: 'QuizGen AI',
    createQuizTitle: 'Create a New Quiz',
    createQuizSubtitle: 'Upload a document (.docx or .pdf) to generate a quiz.',
    uploadLabel: 'Upload Document',
    uploadButton: 'Upload a file',
    uploadDragDrop: 'or drag and drop',
    uploadFileType: 'DOCX, PDF up to 10MB',
    difficultyLabel: 'Difficulty',
    timeLimitLabel: 'Time Limit (minutes)',
    numQuestionsLabel: 'Number of Questions',
    mcLabel: 'Multiple Choice',
    essayLabel: 'Essay',
    generateButton: 'Generate Quiz',
    loadingParse: 'Analyzing your document...',
    loadingGenerate: 'Generating your quiz with AI...',
    errorNoFile: 'Please upload a file first.',
    errorInvalidFileType: 'Unsupported file type. Please upload a .docx or .pdf file.',
  },
  vi: {
    appName: 'QuizGen AI',
    createQuizTitle: 'Tạo bài kiểm tra mới',
    createQuizSubtitle: 'Tải lên tài liệu (.docx hoặc .pdf) để tạo bài kiểm tra.',
    uploadLabel: 'Tải lên tài liệu',
    uploadButton: 'Chọn tệp',
    uploadDragDrop: 'hoặc kéo và thả',
    uploadFileType: 'DOCX, PDF tối đa 10MB',
    difficultyLabel: 'Độ khó',
    timeLimitLabel: 'Thời gian giới hạn (phút)',
    numQuestionsLabel: 'Số lượng câu hỏi',
    mcLabel: 'Trắc nghiệm',
    essayLabel: 'Tự luận',
    generateButton: 'Tạo bài kiểm tra',
    loadingParse: 'Đang phân tích tài liệu của bạn...',
    loadingGenerate: 'Đang tạo bài kiểm tra bằng AI...',
    errorNoFile: 'Vui lòng tải lên một tệp trước.',
    errorInvalidFileType: 'Loại tệp không được hỗ trợ. Vui lòng tải lên tệp .docx hoặc .pdf.',
  }
};

const App: React.FC = () => {
  const [theme, toggleTheme] = useTheme();
  const [gameState, setGameState] = useState<GameState>('setup');
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers | null>(null);
  const [docText, setDocText] = useState<string>('');
  const [language, setLanguage] = useState<Language>('en');

  const t = useCallback((key: keyof typeof translations['en']) => {
    return translations[language][key] || key;
  }, [language]);


  const handleQuizStart = (config: QuizConfig, data: QuizData, documentText: string) => {
    setQuizConfig(config);
    setQuizData(data);
    setDocText(documentText);
    setGameState('quiz');
  };

  const handleQuizSubmit = (answers: QuizAnswers) => {
    setQuizAnswers(answers);
    setGameState('results');
  };

  const handleRestart = () => {
    setGameState('setup');
    setQuizConfig(null);
    setQuizData(null);
    setQuizAnswers(null);
    setDocText('');
  };

  const renderContent = () => {
    switch (gameState) {
      case 'quiz':
        if (quizConfig && quizData) {
          return <QuizScreen config={quizConfig} data={quizData} onSubmit={handleQuizSubmit} />;
        }
        // Fallback to setup if data is missing
        handleRestart();
        return null;
      case 'results':
         if (quizConfig && quizData && quizAnswers) {
          return <ResultsScreen config={quizConfig} data={quizData} answers={quizAnswers} docText={docText} onRestart={handleRestart} />;
        }
        // Fallback to setup if data is missing
        handleRestart();
        return null;
      case 'setup':
      default:
        return <SetupScreen onQuizStart={handleQuizStart} t={t} language={language}/>;
    }
  };

  return (
    <div className={`min-h-screen bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary font-sans transition-colors duration-300`}>
      <Header theme={theme} toggleTheme={toggleTheme} language={language} setLanguage={setLanguage} t={t} />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
