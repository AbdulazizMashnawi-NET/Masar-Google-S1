import { useLanguage } from '../context/LanguageContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const HEIGHT_PX: Record<NonNullable<BrandLogoProps['size']>, number> = {
  sm: 38,
  md: 46,
  lg: 54,
};

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const { t } = useLanguage();
  const height = HEIGHT_PX[size];

  return (
    <span className="inline-flex items-center shrink-0 select-none">
      <img
        src="/assets/aistudio/daab-logo-light_a6229009.svg"
        alt={t.brandName}
        style={{ height: `${height}px`, width: 'auto' }}
        className="block dark:hidden shrink-0 object-contain"
      />
      <img
        src="/assets/aistudio/daab-logo-dark_6a46e5f3.svg"
        alt={t.brandName}
        style={{ height: `${height}px`, width: 'auto' }}
        className="hidden dark:block shrink-0 object-contain"
      />
    </span>
  );
}
