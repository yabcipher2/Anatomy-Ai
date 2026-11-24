import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Brain, BookOpen, Trophy, Zap } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';

export const LandingPage = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Brain className="text-blue-600" size={32} />
          <span className="text-2xl font-bold text-gray-800">Anatomy AI</span>
        </div>
        <div className="flex items-center gap-4">
          <LanguageSelector />
          <Link
            to="/login"
            className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            {t('common.login')}
          </Link>
          <Link
            to="/register"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            {t('common.register')}
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            {t('landing.title')}
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            {t('landing.subtitle')}
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg"
            >
              {t('landing.cta')}
            </Link>
            <Link
              to="/about"
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 font-semibold text-lg"
            >
              {t('landing.learnMore')}
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <BookOpen className="text-blue-600 mb-4" size={40} />
            <h3 className="text-xl font-semibold mb-2">Interactive Learning</h3>
            <p className="text-gray-600">
              Explore anatomy systems with detailed content and visual aids
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <Zap className="text-blue-600 mb-4" size={40} />
            <h3 className="text-xl font-semibold mb-2">AI-Powered Tutoring</h3>
            <p className="text-gray-600">
              Get instant answers to your questions with AI assistance
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <Trophy className="text-blue-600 mb-4" size={40} />
            <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
            <p className="text-gray-600">
              Monitor your learning journey and achievements
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
