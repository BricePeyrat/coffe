'use client';

import { Product, CERTIFICATION_LABELS } from '@/lib/api';

interface CertificationBadgesProps {
  product: Product;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  variant?: 'badges' | 'inline' | 'icons-only';
}

// SVG Icons for certifications
const CertificationIcons: Record<string, React.FC<{ className?: string }>> = {
  // EU Organic / Bio - Feuille stylisée
  bio: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z"/>
    </svg>
  ),

  // Fair Trade - Balance/Équité
  fair_trade: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12,3C13.74,3 15.36,3.5 16.74,4.35C17.38,3.53 18.38,3 19.5,3A3.5,3.5 0 0,1 23,6.5C23,8 22.05,9.28 20.72,9.78C20.9,10.5 21,11.23 21,12A9,9 0 0,1 12,21A9,9 0 0,1 3,12C3,11.23 3.1,10.5 3.28,9.78C1.95,9.28 1,8 1,6.5A3.5,3.5 0 0,1 4.5,3C5.62,3 6.62,3.53 7.26,4.35C8.64,3.5 10.26,3 12,3M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5M16.19,10.3C16.55,10.67 16.55,11.27 16.19,11.64L12.72,15.11C12.35,15.5 11.76,15.5 11.39,15.11L9.22,12.94C8.85,12.56 8.85,11.97 9.22,11.59C9.59,11.22 10.18,11.22 10.55,11.59L12.05,13.09L14.86,10.3C15.23,9.93 15.82,9.93 16.19,10.3Z"/>
    </svg>
  ),

  // Rainforest Alliance - Grenouille
  rainforest: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12,18H6V14H12M21,14V12L19,12C19,8.13 15.87,5 12,5C8.13,5 5,8.13 5,12L3,12V14L5,14V18L3,18V20H21V18L19,18V14M7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12M9,10A1,1 0 0,1 10,11A1,1 0 0,1 9,12A1,1 0 0,1 8,11A1,1 0 0,1 9,10M15,10A1,1 0 0,1 16,11A1,1 0 0,1 15,12A1,1 0 0,1 14,11A1,1 0 0,1 15,10Z"/>
    </svg>
  ),

  // UTZ Certified - Check shield
  utz: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9L10,17Z"/>
    </svg>
  ),
};

// Configuration des certifications avec couleurs et descriptions
const CERTIFICATION_CONFIG: Record<string, {
  label: string;
  shortLabel: string;
  description: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  iconBgColor: string;
}> = {
  bio: {
    label: 'Agriculture Biologique',
    shortLabel: 'Bio',
    description: 'Certifié agriculture biologique européenne',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200',
    iconBgColor: 'bg-emerald-500',
  },
  fair_trade: {
    label: 'Commerce Équitable',
    shortLabel: 'Équitable',
    description: 'Producteurs rémunérés équitablement',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200',
    iconBgColor: 'bg-blue-500',
  },
  rainforest: {
    label: 'Rainforest Alliance',
    shortLabel: 'Rainforest',
    description: 'Culture respectueuse de l\'environnement',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-200',
    iconBgColor: 'bg-green-500',
  },
  utz: {
    label: 'UTZ Certified',
    shortLabel: 'UTZ',
    description: 'Programme de durabilité certifié',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200',
    iconBgColor: 'bg-amber-500',
  },
};

export default function CertificationBadges({
  product,
  size = 'md',
  showLabels = true,
  variant = 'badges'
}: CertificationBadgesProps) {
  const certifications = product.certifications || [];

  // Also check if name contains BIO for backward compatibility
  const isBioInName = product.name.toUpperCase().includes('BIO');
  const hasBio = certifications.includes('bio') || isBioInName;

  // Build final list
  const allCerts = [
    ...(hasBio && !certifications.includes('bio') ? ['bio'] : []),
    ...certifications
  ];
  const finalCerts = Array.from(new Set(allCerts));

  if (finalCerts.length === 0) return null;

  const sizeConfig = {
    sm: {
      icon: 'w-4 h-4',
      iconContainer: 'w-6 h-6',
      text: 'text-xs',
      padding: 'px-2 py-1',
      gap: 'gap-1.5',
    },
    md: {
      icon: 'w-5 h-5',
      iconContainer: 'w-8 h-8',
      text: 'text-sm',
      padding: 'px-3 py-1.5',
      gap: 'gap-2',
    },
    lg: {
      icon: 'w-6 h-6',
      iconContainer: 'w-10 h-10',
      text: 'text-base',
      padding: 'px-4 py-2',
      gap: 'gap-2.5',
    },
  };

  const config = sizeConfig[size];

  // Variant: Icons only (compact)
  if (variant === 'icons-only') {
    return (
      <div className="flex items-center gap-1.5">
        {finalCerts.map((cert) => {
          const certConfig = CERTIFICATION_CONFIG[cert];
          const IconComponent = CertificationIcons[cert];
          if (!certConfig || !IconComponent) return null;

          return (
            <div
              key={cert}
              className={`${config.iconContainer} rounded-full ${certConfig.iconBgColor} flex items-center justify-center`}
              title={certConfig.label}
            >
              <IconComponent className={`${config.icon} text-white`} />
            </div>
          );
        })}
      </div>
    );
  }

  // Variant: Inline (horizontal compact)
  if (variant === 'inline') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {finalCerts.map((cert) => {
          const certConfig = CERTIFICATION_CONFIG[cert];
          const IconComponent = CertificationIcons[cert];
          if (!certConfig || !IconComponent) return null;

          return (
            <div
              key={cert}
              className={`inline-flex items-center ${config.gap} ${config.padding} rounded-full ${certConfig.bgColor} ${certConfig.textColor} border ${certConfig.borderColor}`}
              title={certConfig.description}
            >
              <div className={`${config.iconContainer} rounded-full ${certConfig.iconBgColor} flex items-center justify-center flex-shrink-0`}>
                <IconComponent className={`${config.icon} text-white`} />
              </div>
              {showLabels && (
                <span className={`${config.text} font-medium`}>
                  {size === 'sm' ? certConfig.shortLabel : certConfig.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Variant: Badges (default - cards style)
  return (
    <div className="flex flex-wrap gap-2">
      {finalCerts.map((cert) => {
        const certConfig = CERTIFICATION_CONFIG[cert];
        const IconComponent = CertificationIcons[cert];
        if (!certConfig || !IconComponent) return null;

        return (
          <div
            key={cert}
            className={`inline-flex items-center ${config.gap} ${config.padding} rounded-xl ${certConfig.bgColor} border ${certConfig.borderColor} transition-all hover:shadow-sm`}
            title={certConfig.description}
          >
            <div className={`${config.iconContainer} rounded-lg ${certConfig.iconBgColor} flex items-center justify-center flex-shrink-0 shadow-sm`}>
              <IconComponent className={`${config.icon} text-white`} />
            </div>
            {showLabels && (
              <div className="flex flex-col">
                <span className={`${config.text} font-semibold ${certConfig.textColor}`}>
                  {certConfig.shortLabel}
                </span>
                {size !== 'sm' && (
                  <span className="text-[10px] text-muted leading-tight">
                    Certifié
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
