import { TIER_META, type ConnectionsGroup } from '../types';

interface CategoryBannerProps {
  group: ConnectionsGroup;
}

export function CategoryBanner({ group }: CategoryBannerProps) {
  const tier = TIER_META[group.difficulty];

  return (
    <div
      className={`animate-gentle-pop flex flex-col items-center justify-center rounded-2xl border-2 px-4 py-3.5 text-center shadow-xs ${tier.bannerBg} ${tier.bannerBorder} ${tier.bannerText}`}
    >
      <div className="mb-1 flex items-center gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${tier.pillBg}`}
        >
          {tier.label}
        </span>
      </div>
      <div className="font-serif text-base font-extrabold tracking-wide sm:text-lg">
        {group.category}
      </div>
      <div className="mt-1 text-xs font-bold tracking-wide opacity-90 sm:text-sm">
        {group.words.join('  ·  ')}
      </div>
    </div>
  );
}
