
import React, { useState, useCallback } from 'react';
import { QuizConfig, QuizData, Difficulty, Language } from '../../types';
import { DIFFICULTIES } from '../../constants';
import { parseFile } from '../../services/fileParser';
import { generateQuizFromContent } from '../../services/geminiService';
import Card from '../common/Card';
import Button from '../common/Button';
import Spinner from '../common/Spinner';
import { UploadIcon } from '../common/Icons';

interface SetupScreenProps {
  onQuizStart: (config: QuizConfig, data: QuizData, docText: string) => void;
  t: (key: any) => string;
  language: Language;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onQuizStart, t, language }) => {
  const [file, setFile] = useState<File | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [numMultipleChoice, setNumMultipleChoice] = useState<number>(5);
  const [numEssay, setNumEssay] = useState<number>(2);
  const [timeLimit, setTimeLimit] = useState<number>(15);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
       if (selectedFile.type === 'application/pdf' || selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setFile(selectedFile);
      } else {
        setError(t('errorInvalidFileType'));
      }
    }
  };

  const handleGenerateQuiz = async () => {
    if (!file) {
      setError(t('errorNoFile'));
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      setLoadingMessage(t('loadingParse'));
      const documentText = await parseFile(file);
      
      setLoadingMessage(t('loadingGenerate'));
      const quizData = await generateQuizFromContent(
        documentText,
        difficulty,
        numMultipleChoice,
        numEssay,
        language
      );

      const quizConfig: QuizConfig = {
        fileName: file.name,
        difficulty,
        numMultipleChoice,
        numEssay,
        timeLimit,
      };

      onQuizStart(quizConfig, quizData, documentText);

    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-display text-text-primary dark:text-dark-text-primary">{t('createQuizTitle')}</h2>
          <p className="text-text-secondary dark:text-dark-text-secondary mt-2">{t('createQuizSubtitle')}</p>
        </div>

        {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md" role="alert"><p>{error}</p></div>}
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64">
             <Spinner text={loadingMessage} />
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleGenerateQuiz(); }} className="space-y-6">
            <div>
              <label htmlFor="file-upload" className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">{t('uploadLabel')}</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-border dark:border-dark-border border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <UploadIcon className="mx-auto h-12 w-12 text-text-secondary" />
                  <div className="flex text-sm text-text-secondary dark:text-dark-text-secondary">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-surface dark:bg-dark-surface rounded-md font-medium text-primary dark:text-dark-primary hover:text-primary-focus dark:hover:text-dark-primary-focus focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary">
                      <span>{t('uploadButton')}</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".docx,.pdf" />
                    </label>
                    <p className="pl-1">{t('uploadDragDrop')}</p>
                  </div>
                   {file ? (
                    <p className="text-sm text-primary dark:text-dark-primary font-semibold">{file.name}</p>
                  ) : (
                    <p className="text-xs text-text-secondary">{t('uploadFileType')}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="difficulty" className="block text-sm font-medium text-text-primary dark:text-dark-text-primary">{t('difficultyLabel')}</label>
                    <select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-border dark:border-dark-border bg-surface dark:bg-dark-surface text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md">
                        {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="timeLimit" className="block text-sm font-medium text-text-primary dark:text-dark-text-primary">{t('timeLimitLabel')}</label>
                    <input type="number" id="timeLimit" value={timeLimit} min="1" onChange={(e) => setTimeLimit(parseInt(e.target.value))} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-border dark:border-dark-border bg-surface dark:bg-dark-surface text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md" />
                </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary">{t('numQuestionsLabel')}</label>
              <div className="mt-2 space-y-4">
                  <div>
                      <label htmlFor="num-mc" className="text-sm text-text-secondary dark:text-dark-text-secondary">{t('mcLabel')}: {numMultipleChoice}</label>
                      <input type="range" id="num-mc" min="1" max="15" value={numMultipleChoice} onChange={(e) => setNumMultipleChoice(parseInt(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary dark:accent-dark-primary"/>
                  </div>
                  <div>
                      <label htmlFor="num-essay" className="text-sm text-text-secondary dark:text-dark-text-secondary">{t('essayLabel')}: {numEssay}</label>
                      <input type="range" id="num-essay" min="0" max="5" value={numEssay} onChange={(e) => setNumEssay(parseInt(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary dark:accent-dark-primary"/>
                  </div>
              </div>
            </div>

            <Button type="submit" disabled={!file} className="w-full" size="lg">
              {t('generateButton')}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export default SetupScreen;
