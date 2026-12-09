import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';

export const HeroSection = () => {
  const { t } = useTranslation();

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text */}
          <div className="text-white space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Sparkles size={20} className="text-cyan-400" />
              </div>
              <span className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
                {t('landing.badge') || 'Premium Medical Education'}
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              {t('landing.title')}
            </h1>

            <p className="text-xl text-gray-300 max-w-lg">
              {t('landing.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/register" className="inline-block">
                <Button
                  variant="primary"
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
                >
                  {t('landing.cta') || 'Get Started'}
                  <ArrowRight size={20} />
                </Button>
              </Link>
              <Link to="/anatomy/systems" className="inline-block">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400/10"
                >
                  {t('landing.explore') || 'Explore Anatomy'}
                </Button>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6 pt-8 border-t border-white/10">
              <div>
                <div className="text-2xl font-bold text-cyan-400">9</div>
                <div className="text-sm text-gray-400">{t('landing.anatomySystems') || 'Anatomy Systems'}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-cyan-400">Multi</div>
                <div className="text-sm text-gray-400">{t('landing.languages') || '6 Languages'}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-cyan-400">3D</div>
                <div className="text-sm text-gray-400">{t('landing.explorer') || 'Interactive Explorer'}</div>
              </div>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="relative h-96 md:h-full flex items-center justify-center">
            {/* Placeholder for anatomical visualization */}
            <div className="relative w-full h-full max-w-md">
              {/* Outer circle glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-3xl opacity-20 animate-pulse" />

              {/* Inner visual container */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-72 h-72 bg-gradient-to-br from-blue-600/30 to-cyan-600/30 rounded-2xl border border-cyan-400/30 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                  {/* Animated gradient overlay */}
                  <div className="absolute inset-0 opacity-50 animate-pulse">
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent" />
                  </div>

                  {/* Text indicating pending video */}
                  <div className="relative text-center space-y-3 z-10">
                    <div className="text-cyan-300 font-semibold">
                      {t('landing.videoHeroStatus') || '3D Anatomical Visualization'}
                    </div>
                    <p className="text-sm text-gray-300 px-4">
                      {t('landing.videoHeroPending') || 'Premium medical video pending'}
                    </p>
                  </div>

                  {/* Decorative circles */}
                  <div className="absolute top-4 right-4 w-20 h-20 border-2 border-cyan-400/40 rounded-full" />
                  <div className="absolute bottom-4 left-4 w-16 h-16 border-2 border-blue-400/40 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <div className="text-cyan-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </div>
  );
};
