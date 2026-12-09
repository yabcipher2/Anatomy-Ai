import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';
import type { AnatomicalStructure } from '../../types';
import { Card, CardBody } from '../common';

interface StructurePanelProps {
  /**
   * `depth` is set when the list is a flattened hierarchy; it indents the row so
   * a bone reads as a child of its region, in both LTR and RTL layouts.
   */
  structures: (AnatomicalStructure & { depth?: number })[];
  selectedStructure: AnatomicalStructure | null;
  onSelectStructure: (structure: AnatomicalStructure) => void;
  isLoading: boolean;
  /**
   * True when the structure (or the region containing it) is currently hidden in
   * the 3D view. Omit to disable visibility affordances entirely.
   */
  isStructureHidden?: (structure: AnatomicalStructure) => boolean;
  /**
   * Toggles visibility for one row. Rows stay selectable while hidden, so a
   * hidden bone can still be read about and shown again.
   */
  onToggleVisibility?: (structure: AnatomicalStructure) => void;
}

/**
 * StructurePanel - Displays selectable anatomical structures
 * Shows list of structures with selection interaction
 * Updates info panel when structure is selected
 */
export const StructurePanel = ({
  structures,
  selectedStructure,
  onSelectStructure,
  isLoading,
  isStructureHidden,
  onToggleVisibility,
}: StructurePanelProps) => {
  const { t } = useTranslation();

  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <CardBody className="flex-1 overflow-y-auto space-y-2">
        <h3 className="sticky top-0 z-10 bg-[#0b1526] py-2 text-base font-semibold text-white">
          {t('anatomy.structures') || 'Structures'}
        </h3>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 rounded bg-white/[0.08] animate-pulse" />
            ))}
          </div>
        ) : structures.length > 0 ? (
          <div className="space-y-1">
            {structures.map((structure) => {
              const isSelected = selectedStructure?.id === structure.id;
              const hidden = isStructureHidden?.(structure) ?? false;

              return (
                <div
                  key={structure.id}
                  className={`flex items-center gap-1 rounded-lg transition-colors ${
                    isSelected
                      ? 'border-s-2 border-cyan-400 bg-cyan-400/10'
                      : 'bg-white/[0.03] hover:bg-white/[0.06]'
                  } ${hidden ? 'opacity-60' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStructure(structure)}
                    aria-pressed={isSelected}
                    aria-label={
                      hidden ? `${structure.name} — ${t('explorer3d.hiddenLabel')}` : undefined
                    }
                    style={{ paddingInlineStart: 12 + (structure.depth ?? 0) * 14 }}
                    className={`min-w-0 flex-1 rounded-lg py-2 pe-2 text-start transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 ${
                      isSelected ? 'font-semibold text-cyan-100' : 'text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: structure.defaultColor,
                          opacity: hidden ? 0.4 : 1,
                        }}
                      />
                      <span
                        className={`min-w-0 truncate text-sm font-medium ${
                          hidden ? 'line-through decoration-slate-600' : ''
                        }`}
                      >
                        {structure.name}
                      </span>
                    </div>
                  </button>

                  {onToggleVisibility && (
                    <button
                      type="button"
                      onClick={() => onToggleVisibility(structure)}
                      aria-label={
                        hidden
                          ? t('explorer3d.showNamed', { name: structure.name })
                          : t('explorer3d.hideNamed', { name: structure.name })
                      }
                      title={
                        hidden
                          ? t('explorer3d.showNamed', { name: structure.name })
                          : t('explorer3d.hideNamed', { name: structure.name })
                      }
                      className="me-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-500 transition-colors hover:bg-white/10 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      {hidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-4 text-sm text-slate-500">
            {t('common.noDataAvailable') || 'No structures available'}
          </p>
        )}
      </CardBody>
    </Card>
  );
};
