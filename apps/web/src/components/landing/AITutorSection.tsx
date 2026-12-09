import { useTranslation } from 'react-i18next';
import { MessageSquare, Lightbulb, CheckCircle } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

export const AITutorSection = () => {
  const { t } = useTranslation();

  return (
    <section className="py-20 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-50 rounded-full">
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
                {t('landing.tutorTitle') || 'AI Assistant'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t('landing.tutorHeading') || 'Your Personal AI Tutor'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('landing.tutorDescription') || 'Get instant answers to anatomy questions and personalized learning support'}
            </p>
          </div>
        </ScrollReveal>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          {/* Left - Chat Preview */}
          <ScrollReveal>
            <div className="card-premium overflow-hidden">
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">
                  {t('landing.tutorChat') || 'Sample Question'}
                </h3>
              </div>
              <div className="p-6 space-y-4 h-80 overflow-y-auto">
                {/* User message */}
                <div className="flex justify-end">
                  <div className="max-w-xs bg-blue-600 text-white rounded-lg px-4 py-3">
                    <p className="text-sm">
                      {t('landing.sampleQ1') || 'What are the main chambers of the heart?'}
                    </p>
                  </div>
                </div>

                {/* AI response */}
                <div className="flex justify-start">
                  <div className="max-w-xs bg-gray-100 text-gray-900 rounded-lg px-4 py-3">
                    <p className="text-sm mb-2">
                      {t('landing.sampleA1') || 'The heart has four main chambers:'}
                    </p>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• {t('landing.sampleA1a') || 'Right atrium'}</li>
                      <li>• {t('landing.sampleA1b') || 'Right ventricle'}</li>
                      <li>• {t('landing.sampleA1c') || 'Left atrium'}</li>
                      <li>• {t('landing.sampleA1d') || 'Left ventricle'}</li>
                    </ul>
                  </div>
                </div>

                {/* User follow-up */}
                <div className="flex justify-end">
                  <div className="max-w-xs bg-blue-600 text-white rounded-lg px-4 py-3">
                    <p className="text-sm">
                      {t('landing.sampleQ2') || 'How does blood flow through them?'}
                    </p>
                  </div>
                </div>

                {/* AI follow-up */}
                <div className="flex justify-start">
                  <div className="max-w-xs bg-gray-100 text-gray-900 rounded-lg px-4 py-3">
                    <p className="text-sm">
                      {t('landing.sampleA2') || 'Blood flows: right atrium → right ventricle → lungs → left atrium → left ventricle → body'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right - Features */}
          <ScrollReveal delay={100}>
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {t('landing.tutorFeatures') || 'Smart Learning Features'}
              </h3>

              {[
                {
                  icon: MessageSquare,
                  title: t('landing.tutorFeature1') || '24/7 Availability',
                  desc: t('landing.tutorFeature1Desc') || 'Ask questions anytime and get instant answers',
                },
                {
                  icon: Lightbulb,
                  title: t('landing.tutorFeature2') || 'Context-Aware',
                  desc: t('landing.tutorFeature2Desc') || 'AI understands anatomy context and provides relevant answers',
                },
                {
                  icon: CheckCircle,
                  title: t('landing.tutorFeature3') || 'Personalized',
                  desc: t('landing.tutorFeature3Desc') || 'Tailored to your learning level and progress',
                },
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <Icon size={24} className="text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {feature.title}
                      </h4>
                      <p className="text-gray-600 text-sm">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Status note */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mt-6">
                <p className="text-sm text-blue-900">
                  <span className="font-semibold">Note:</span> {t('landing.tutorStatus') || 'AI tutor functionality is coming soon. Currently showing sample interaction.'}
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
