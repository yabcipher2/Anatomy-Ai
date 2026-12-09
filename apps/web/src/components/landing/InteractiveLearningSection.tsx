import { useTranslation } from 'react-i18next';
import { BookOpen, Layers, Zap } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

export const InteractiveLearningSection = () => {
  const { t } = useTranslation();

  const steps = [
    {
      icon: BookOpen,
      title: t('landing.step1Title') || 'Systems',
      description: t('landing.step1Desc') || 'Start with an overview of major anatomical systems like cardiovascular, nervous, and skeletal systems.',
    },
    {
      icon: Layers,
      title: t('landing.step2Title') || 'Organs',
      description: t('landing.step2Desc') || 'Dive into individual organs within each system and understand their structure and function.',
    },
    {
      icon: Zap,
      title: t('landing.step3Title') || 'Structures',
      description: t('landing.step3Desc') || 'Explore detailed anatomical structures, tissues, and their intricate relationships.',
    },
  ];

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-50 rounded-full">
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
                {t('landing.learningTitle') || 'Learning Journey'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t('landing.learningHeading') || 'Progressive Learning Path'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('landing.learningDescription') || 'Learn anatomy from broad concepts to detailed structures in a structured, progressive way'}
            </p>
          </div>
        </ScrollReveal>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <ScrollReveal key={index} delay={index * 100}>
                <div className="relative">
                  {/* Connection line */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-16 -right-4 w-8 h-1 bg-gradient-to-r from-blue-600 to-cyan-600" />
                  )}

                  <div className="card-premium p-8 h-full">
                    {/* Step number */}
                    <div className="inline-block mb-6 px-3 py-1 bg-blue-600 text-white text-sm font-bold rounded-full">
                      {index + 1}
                    </div>

                    {/* Icon */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-xl w-fit">
                      <Icon size={32} className="text-blue-600" />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {step.title}
                    </h3>
                    <p className="text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Learning Features */}
        <ScrollReveal>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="card-premium p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {t('landing.featureInteractive') || 'Interactive Visualizations'}
              </h3>
              <p className="text-gray-600 mb-4">
                {t('landing.featureInteractiveDesc') || 'Explore 3D anatomical models and interactive diagrams that bring structures to life'}
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.feature3D') || 'Interactive 3D Models'}
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.featureZoom') || 'Detailed Zoom Capabilities'}
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.featureRotate') || 'Full 360° Rotation'}
                </li>
              </ul>
            </div>

            <div className="card-premium p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {t('landing.featureContent') || 'Rich Content'}
              </h3>
              <p className="text-gray-600 mb-4">
                {t('landing.featureContentDesc') || 'Comprehensive information with medical accuracy and professional illustrations'}
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.featureText') || 'Detailed Text Content'}
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.featureImages') || 'Professional Illustrations'}
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  {t('landing.featureAccurate') || 'Medically Accurate Data'}
                </li>
              </ul>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
