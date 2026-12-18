import {
  BookOpen,
  Briefcase,
  Film,
  HeartPulse,
  ShoppingBag,
  Smartphone,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { AppCategory } from '../../types/app';
import { getCategoryMeta } from '../../utils/formatters';

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: AppCategory | string;
  className?: string;
}) {
  switch (category) {
    case 'Finance':
      return <Wallet className={className} />;
    case 'Education':
      return <BookOpen className={className} />;
    case 'Entertainment':
      return <Film className={className} />;
    case 'Shopping':
      return <ShoppingBag className={className} />;
    case 'Tools':
      return <Wrench className={className} />;
    case 'Productivity':
      return <Briefcase className={className} />;
    case 'Health & Fitness':
      return <HeartPulse className={className} />;
    default:
      return <Smartphone className={className} />;
  }
}

export function CategoryBadge({ category }: { category: AppCategory | string }) {
  const meta = getCategoryMeta(category);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-semibold ${meta.accent}`}
    >
      <CategoryIcon category={meta.name} className="h-3 w-3" />
      {meta.name}
    </span>
  );
}
