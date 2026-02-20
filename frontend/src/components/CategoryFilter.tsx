import { Category } from '@/types';
import clsx from 'clsx';

interface CategoryFilterProps {
  categories: Category[];
  selected: string | null;
  onSelect: (slug: string | null) => void;
}

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect(null)}
        className={clsx(
          'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
          selected === null
            ? 'bg-bluelight-500 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        )}
      >
        All Offers
      </button>
      {categories.map((category) => (
        <button
          key={category.slug}
          onClick={() => onSelect(category.slug)}
          className={clsx(
            'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
            selected === category.slug
              ? 'bg-bluelight-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          {category.name}
          <span className="ml-1 text-[0.6rem] opacity-70">({category.offerCount})</span>
        </button>
      ))}
    </div>
  );
}
