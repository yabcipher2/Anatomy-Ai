import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Box, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';
import { ScrollReveal } from './ScrollReveal';

export const Heart3DSection = () => {
  const { t } = useTranslation();

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-50 rounded-full">
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
                {t('landing.3dTitle') || '3D Exploration'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t('landing.3dHeading') || 'Interactive 3D Heart Explorer'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('landing.3dDescription') || 'Explore the cardiovascular system with our advanced 3D visualization tool'}
            </p>
          </div>
        </ScrollReveal>

        {/* Content Grid */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left - Visual Preview */}
          <ScrollReveal>
            <div className="card-premium overflow-hidden h-96 flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900">
              {/* Animated 3D-like shape */}
              <div className="relative w-48 h-48">
                {/* Outer glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-2xl opacity-30 animate-pulse" />

                {/* Inner cube representation */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-40 h-40">
                    {/* Front face */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-80 transform perspective" style={{ transform: 'rotateX(20deg) rotateY(-20deg)' }} />

                    {/* Icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Box size={80} className="text-white opacity-80 animate-bounce" />
                    </div>
                  </div>
                </div>

                {/* Rotating rings */}
                <div className="absolute inset-0 border-2 border-cyan-400 rounded-full opacity-30 animate-spin" style={{ animationDuration: '20s' }} />
                <div className="absolute inset-4 border-2 border-blue-400 rounded-full opacity-20 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />
              </div>
            </div>
          </ScrollReveal>

          {/* Right - Features & CTA */}
          <ScrollReveal delay={100}>
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('landing.explorerFeatures') || 'Full Control Exploration'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {t('landing.explorerFeaturesDesc') || 'Rotate, zoom, and inspect every detail of the heart structure with intuitive 3D controls'}
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-3">
                {[
                  { title: t('landing.feature3DRotate') || 'Full 360° Rotation', desc: t('landing.feature3DRotateDesc') || 'View from any angle' },
                  { title: t('landing.feature3DZoom') || 'Detailed Zoom', desc: t('landing.feature3DZoomDesc') || 'Inspect fine structures' },
                  { title: t('landing.feature3DLayers') || 'Layer Information', desc: t('landing.feature3DLayersDesc') || 'Learn about anatomical layers' },
                  { title: t('landing.feature3DLabels') || 'Interactive Labels', desc: t('landing.feature3DLabelsDesc') || 'Identify key structures' },
                ].map((item, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{item.title}</p>
                      <p className="text-sm text-gray-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Status Note */}
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-900">
                  <span className="font-semibold">Status:</span> {t('landing.3dStatus') || 'Model visualization pending premium licensed asset'}
                </p>
              </div>

              {/* CTA Button */}
              <Link to="/anatomy/explorer/heart">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="gap-2"
                >
                  {t('landing.explore3D') || 'Explore Heart 3D'}
                  <ArrowRight size={20} />
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
