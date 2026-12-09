import { useTranslation } from 'react-i18next';
import type { AnatomicalStructure } from '../../types';
import { Card, CardBody } from '../common';
import { ArrowUpRight, Crosshair, Info } from 'lucide-react';

/** One published child record, as returned by the structure detail endpoint. */
export interface StructureRelation {
  id: string;
  name: string;
  nameEn?: string | null;
  slug: string;
  scaleLevel?: string;
}

/** The detail payload adds relations the list payload does not carry. */
export interface StructureDetail extends AnatomicalStructure {
  system?: { id: string; name: string; slug: string } | null;
  parent?: StructureRelation | null;
  children?: StructureRelation[];
}

export interface InfoPanelProps {
  structure: StructureDetail | null;
  /** Ancestor names from the system down to the parent, for "Location". */
  ancestors: { name: string; slug: string }[];
  /** Sibling structures: real records that share the same parent. */
  siblings: StructureRelation[];
  /** True when the current model maps geometry to this structure. */
  hasMesh: boolean;
  onSelectSlug: (slug: string) => void;
  onFocus: (structure: StructureDetail) => void;
  language: string;
}

/**
 * InfoPanel — the selected structure's record.
 *
 * Every field is printed straight from the API: nothing is inferred or written
 * to fill a gap. When a field is empty the panel says so instead of inventing
 * content, and clinical notes only appear when reviewed content exists.
 */
export const InfoPanel = ({
  structure,
  ancestors,
  siblings,
  hasMesh,
  onSelectSlug,
  onFocus,
  language,
}: InfoPanelProps) => {
  const { t } = useTranslation();

  if (!structure) {
    return (
      <Card className="h-full">
        <CardBody className="flex min-h-64 items-center justify-center">
          <p className="text-center text-sm text-slate-500">
            {t('anatomy.selectStructure') || 'Select a structure to view details'}
          </p>
        </CardBody>
      </Card>
    );
  }

  const isRTL = language === 'ar';
  const children = structure.children ?? [];
  const path = [...ancestors, { name: structure.name, slug: structure.slug }];
  const hasClinical = Boolean(structure.clinicalRelevance);
  // Localization is reported by the API, never guessed: a draft translation is
  // labelled as unreviewed, and any field served in English is called out
  // instead of silently passing as the selected language.
  const fallbackFields = structure.localization?.fallbackFields ?? [];
  const proseFallback = fallbackFields.some((field) =>
    ['name', 'description', 'function', 'clinicalRelevance'].includes(field)
  );
  const translationDraft = structure.localization?.translation?.status === 'DRAFT';
  const description =
    typeof structure.description === 'string' ? structure.description : null;
  const func = typeof structure.function === 'string' ? structure.function : null;
  const clinical =
    typeof structure.clinicalRelevance === 'string' ? structure.clinicalRelevance : null;

  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <CardBody className={`flex-1 space-y-4 overflow-y-auto ${isRTL ? 'rtl' : ''}`}>
        <div className="border-b border-white/10 pb-3">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 h-6 w-6 shrink-0 rounded border border-white/20"
              style={{ backgroundColor: structure.defaultColor }}
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-white sm:text-xl">{structure.name}</h2>
              {structure.scientificName && (
                <p className="text-sm italic text-slate-400">{structure.scientificName}</p>
              )}
              {structure.commonName && (
                <p className="text-xs text-slate-500">{structure.commonName}</p>
              )}
              {structure.nameEn && structure.nameEn !== structure.name && (
                <p className="mt-0.5 text-[11px] text-slate-500">{structure.nameEn}</p>
              )}
            </div>
          </div>

          {translationDraft && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10.5px] font-medium text-amber-100">
              {t('explorer3d.translationDraft')}
            </p>
          )}

          {proseFallback && (
            <p className="mt-2 rounded border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] leading-snug text-slate-400">
              {t('explorer3d.translationFallback')}
            </p>
          )}

          <button
            type="button"
            onClick={() => onFocus(structure)}
            disabled={!hasMesh}
            title={hasMesh ? t('explorer3d.focusSelected') : t('explorer3d.noMeshForStructure')}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/40 bg-cyan-400/10 px-2.5 py-1 text-[11.5px] font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.03] disabled:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <Crosshair size={13} aria-hidden />
            {t('explorer3d.focusSelected')}
          </button>
        </div>

        {/* Location: the real hierarchy path plus the system it belongs to. */}
        <div>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {t('explorer3d.location')}
          </h3>
          <nav aria-label={t('explorer3d.location')} className="flex flex-wrap items-center gap-x-1 gap-y-1">
            {structure.system?.name && (
              <>
                <span className="text-[11.5px] text-slate-400">{structure.system.name}</span>
                <span className="text-slate-600" aria-hidden>
                  ›
                </span>
              </>
            )}
            {path.map((node, index) => {
              const last = index === path.length - 1;
              return (
                <span key={`${node.slug}-${index}`} className="flex items-center gap-1">
                  {last ? (
                    <span className="text-[11.5px] font-medium text-cyan-100">{node.name}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectSlug(node.slug)}
                      className="rounded text-[11.5px] text-slate-400 underline-offset-2 transition-colors hover:text-cyan-200 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      {node.name}
                    </button>
                  )}
                  {!last && (
                    <span className="text-slate-600" aria-hidden>
                      ›
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        </div>

        {description ? (
          <section>
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('anatomy.description') || 'Description'}
            </h3>
            <p className="rounded bg-white/[0.05] px-2.5 py-2 text-sm leading-relaxed text-slate-200">
              {description}
            </p>
          </section>
        ) : (
          <p className="flex items-start gap-1.5 rounded border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[11.5px] leading-snug text-slate-400">
            <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
            {t('explorer3d.contentAwaitingReview')}
          </p>
        )}

        {func && (
          <section>
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('anatomy.function') || 'Function'}
            </h3>
            <p className="rounded bg-emerald-400/10 px-2.5 py-2 text-sm leading-relaxed text-slate-200">
              {func}
            </p>
          </section>
        )}

        {hasClinical && (
          <section>
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('anatomy.clinicalRelevance') || 'Clinical relevance'}
            </h3>
            <p className="rounded bg-amber-400/10 px-2.5 py-2 text-sm leading-relaxed text-slate-200">
              {clinical}
            </p>
          </section>
        )}

        {!hasMesh && (
          <p className="rounded border border-amber-300/30 bg-amber-400/10 px-2.5 py-2 text-[11.5px] leading-snug text-amber-100">
            {t('explorer3d.noMeshForStructure')}
          </p>
        )}

        {/* Parent navigation */}
        {structure.parent && (
          <section>
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('explorer3d.parentStructure')}
            </h3>
            <button
              type="button"
              onClick={() => structure.parent && onSelectSlug(structure.parent.slug)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11.5px] text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <ArrowUpRight size={12} className="rtl:-scale-x-100" aria-hidden />
              {structure.parent.name}
            </button>
          </section>
        )}

        {/* Child structures, only the ones the API actually has. */}
        <section>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {t('explorer3d.childStructures')}
          </h3>
          {children.length > 0 ? (
            <ul className="space-y-1">
              {children.map((child) => (
                <li key={child.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSlug(child.slug)}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-start text-[12px] text-slate-200 transition-colors hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    {child.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11.5px] leading-snug text-slate-500">
              {t('explorer3d.noChildStructures')}
            </p>
          )}
        </section>

        {/* Related structures: real siblings from the same hierarchy level. */}
        {siblings.length > 0 && (
          <section>
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('explorer3d.relatedStructures')}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {siblings.map((sibling) => (
                <button
                  key={sibling.id}
                  type="button"
                  onClick={() => onSelectSlug(sibling.slug)}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:border-cyan-300/50 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  {sibling.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {structure.scientificSource && (
          <section className="border-t border-white/10 pt-2">
            <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t('explorer3d.sourceAttribution')}
            </h3>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {structure.scientificSource}
            </p>
          </section>
        )}
      </CardBody>
    </Card>
  );
};
