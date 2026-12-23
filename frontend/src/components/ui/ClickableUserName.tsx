import React from 'react';
import { motion } from 'framer-motion';
import { useProfileModal } from '../../context/ProfileModalContext';

interface ClickableUserNameProps {
  /** The display name to render */
  name: string;
  /** Student/user ID used to fetch profile */
  userId?: string | number | null;
  /** Optional pre-loaded data to pass to the modal (avoids extra fetch) */
  initialData?: any;
  /** Additional className for the button */
  className?: string;
  /** Role label shown in tooltip */
  role?: string;
  /** Risk level — colors the underline accent */
  riskLevel?: 'high' | 'medium' | 'low';
}

export function ClickableUserName({
  name,
  userId,
  initialData,
  className = '',
  role,
  riskLevel,
}: ClickableUserNameProps) {
  const { openProfile } = useProfileModal();

  // Resolve a valid ID from available data
  const resolvedId = userId ?? initialData?.id ?? initialData?._id ?? initialData?.enrollment_id;

  // Fallback: plain text if no identifiable data at all
  if (!resolvedId && !initialData) {
    return <span className={className}>{name}</span>;
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openProfile(resolvedId ?? name, initialData);
  };

  // Risk-level color map for the underline
  const underlineColor =
    riskLevel === 'high' ? '#f87171' :
    riskLevel === 'medium' ? '#fbbf24' :
    riskLevel === 'low' ? '#34d399' :
    '#818cf8'; // indigo default

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.12 }}
      style={{
        textDecoration: 'underline',
        textDecorationColor: 'transparent',
        textDecorationThickness: '2px',
        textUnderlineOffset: '3px',
        transition: 'color 0.15s, text-decoration-color 0.15s',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.textDecorationColor = underlineColor;
        (e.currentTarget as HTMLElement).style.color = '#4f46e5';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.textDecorationColor = 'transparent';
        (e.currentTarget as HTMLElement).style.color = '';
      }}
      className={`text-left font-semibold text-slate-800 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm ${className}`}
      aria-label={`View profile of ${name}${role ? ` (${role})` : ''}`}
      title={`View ${name}'s profile`}
    >
      {name}
    </motion.button>
  );
}
