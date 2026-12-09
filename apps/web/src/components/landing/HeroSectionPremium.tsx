import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, BookOpen, Lightbulb, Zap } from 'lucide-react';
import { Button } from '../common/Button';

export const HeroSectionPremium = () => {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Large animated gradient spheres for visual interest */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }} />

        {/* Grid pattern for subtle texture */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
          {/* Left Column - Text Content */}
          <div className="text-white space-y-8 flex flex-col justify-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-cyan-500/20 rounded-full border border-cyan-500/30 w-fit slide-in-left">
              <Sparkles size={18} className="text-cyan-400" />
              <span className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
                {t('landing.badge') || 'Premium Medical Education'}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-6 slide-in-left" style={{ animationDelay: '0.1s' }}>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                {t('landing.title') || 'Master Human'}
                <br />
                <span className="gradient-text-blue-cyan">
                  {t('landing.titleHighlight') || 'Anatomy with AI'}
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-300 max-w-xl leading-relaxed">
                {t('landing.subtitle') || 'Interactive 3D learning, AI-powered tutoring, and expert-verified anatomical content for students worldwide'}
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 slide-in-left" style={{ animationDelay: '0.2s' }}>
              <Link to="/register" className="inline-block">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-lg hover:shadow-xl transition-all"
                >
                  {t('landing.getStarted') || 'Get Started Free'}
                  <ArrowRight size={20} />
                </Button>
              </Link>
              <Link to="/anatomy/systems" className="inline-block">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400/10"
                >
                  {t('landing.exploreAnatomy') || 'Explore Anatomy'}
                </Button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 slide-in-left" style={{ animationDelay: '0.3s' }}>
              <div className="space-y-1">
                <div className="text-3xl font-bold text-cyan-400">9</div>
                <div className="text-sm text-gray-400">{t('landing.anatomySystems') || 'Body Systems'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl font-bold text-cyan-400">6</div>
                <div className="text-sm text-gray-400">{t('landing.languages') || 'Languages'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl font-bold text-cyan-400">3D</div>
                <div className="text-sm text-gray-400">{t('landing.explorer') || 'Interactive'}</div>
              </div>
            </div>
          </div>

          {/* Right Column - Visual Element */}
          <div className="relative h-96 md:h-full flex items-center justify-center slide-in-right" style={{ animationDelay: '0.2s' }}>
            {/* Anatomical Visual Container */}
            <div className="relative w-full h-full max-w-md flex items-center justify-center">
              {/* Outer glow rings */}
              <div className="absolute inset-0 rounded-full border-2 border-cyan-500/30 opacity-80 animate-pulse" />
              <div className="absolute inset-8 rounded-full border-2 border-blue-500/20 opacity-60 animate-pulse" style={{ animationDelay: '0.5s' }} />
              <div className="absolute inset-16 rounded-full border-2 border-purple-500/10 opacity-40 animate-pulse" style={{ animationDelay: '1s' }} />

              {/* Central Anatomy Icon Container */}
              <div className="relative z-10">
                <div className="relative">
                  {/* Heart Icon - Premium Animated */}
                  <div className="flex items-center justify-center">
                    <svg
                      className="w-32 h-32 text-red-400 animate-pulse float"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </div>

                  {/* Surrounding icons for anatomy context */}
                  <div className="absolute top-0 left-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center opacity-80 animate-bounce" style={{ animationDelay: '0s' }}>
                    <BookOpen size={24} className="text-white" />
                  </div>
                  <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center opacity-80 animate-bounce" style={{ animationDelay: '0.2s' }}>
                    <Lightbulb size={24} className="text-white" />
                  </div>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center opacity-80 animate-bounce" style={{ animationDelay: '0.4s' }}>
                    <Zap size={24} className="text-white" />
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-3 rounded-full text-white text-sm font-semibold text-center shadow-lg backdrop-blur-sm bg-opacity-90">
                <span>✨ {t('landing.liveNow') || 'Live & Interactive'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce text-cyan-400">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
};
