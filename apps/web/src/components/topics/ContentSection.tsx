import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import React from 'react';
import { Card } from '../common';

interface ContentSectionProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  expandable?: boolean;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
}

/**
 * ContentSection - Reusable section component for topic content
 * Supports expandable/collapsible sections with consistent styling
 */
export const ContentSection: React.FC<ContentSectionProps> = ({
  title,
  children,
  icon,
  expandable = false,
  defaultExpanded = true,
  onToggle,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    onToggle?.(!isExpanded);
  };

  return (
    <Card>
      <div
        className={`p-6 ${expandable ? 'cursor-pointer' : ''}`}
        onClick={expandable ? handleToggle : undefined}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1">
            {icon && <div className="flex-shrink-0">{icon}</div>}
            <h2 className="text-base font-semibold text-white sm:text-lg">
              {title}
            </h2>
          </div>
          {expandable && (
            <ChevronDown
              size={20}
              className={`shrink-0 text-slate-500 transition-transform ${
                isExpanded ? '' : '-rotate-90'
              }`}
            />
          )}
        </div>
      </div>

      {(!expandable || isExpanded) && (
        <div className="border-t border-white/[0.07] px-6 py-4">
          <div className="max-w-none text-sm leading-relaxed text-slate-300">
            {children}
          </div>
        </div>
      )}
    </Card>
  );
};
