import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Brain,
  Heart,
  Zap,
  Bone,
  Droplet,
  Wind,
  Utensils,
  Eye,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ScrollReveal } from './ScrollReveal';

interface System {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

const systemIcons: Record<string, React.ReactNode> = {
  nervous: <Brain size={28} />,
  cardiovascular: <Heart size={28} />,
  muscular: <Zap size={28} />,
  skeletal: <Bone size={28} />,
  circulatory: <Droplet size={28} />,
  respiratory: <Wind size={28} />,
  digestive: <Utensils size={28} />,
  sensory: <Eye size={28} />,
  immune: <Shield size={28} />,
};

export const AnatomySystemsSection = () => {
  const { t, i18n } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['landing-systems', i18n.language],
    queryFn: async () => {
      const res = await axios.get('/api/anatomy/systems', {
        params: { take: 50, language: i18n.language },
      });
      return res.data.data || [];
    },
  });

  const systems = (data as System[]) || [];

  // Map system names to icons
  const getIconForSystem = (systemName: string) => {
    const lowerName = systemName.toLowerCase();
    for (const [key, icon] of Object.entries(systemIcons)) {
      if (lowerName.includes(key)) {
        return icon;
      }
    }
    return <Brain size={28} />;
  };

  return (
    <section className="py-20 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-50 rounded-full">
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
                {t('landing.systemsTitle') || 'Explore All Systems'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t('landing.systemsHeading') || 'The 9 Anatomy Systems'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('landing.systemsDescription') || 'Dive deep into each major system of the human body with interactive visualizations and comprehensive content'}
            </p>
          </div>
        </ScrollReveal>

        {/* Systems Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {systems.map((system, index) => (
              <ScrollReveal key={system.id} delay={index * 50}>
                <Link to={`/anatomy/systems/${system.slug}`}>
                  <div className="card-premium p-8 group cursor-pointer">
                    {/* Icon Container */}
                    <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl group-hover:from-blue-100 group-hover:to-cyan-100 w-fit transition-colors">
                      <div className="text-blue-600 group-hover:text-cyan-600 transition-colors">
                        {getIconForSystem(system.name)}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                      {system.name}
                    </h3>

                    {/* Description */}
                    {system.description && (
                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {system.description}
                      </p>
                    )}

                    {/* Link Indicator */}
                    <div className="flex items-center gap-2 text-blue-600 font-semibold mt-4 group-hover:gap-3 transition-all">
                      <span>{t('common.explore') || 'Explore'}</span>
                      <ArrowRight size={18} />
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
