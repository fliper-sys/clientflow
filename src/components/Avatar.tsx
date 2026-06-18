import React, { useState, useEffect } from 'react';

interface AvatarProps {
  src?: string;
  name?: string;
  className?: string;
  id?: string;
}

export default function Avatar({ src, name = '?', className = '', id }: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  // Monitor src changes to retry rendering
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const initials = name
    .trim()
    .split(/\s+/)
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

  // Get a high-contrast premium visual gradient based on the name hash
  const getGradientClass = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % 5;
    const gradients = [
      'from-indigo-600 to-indigo-700 text-white',
      'from-emerald-500 to-teal-600 text-white',
      'from-amber-500 to-orange-600 text-white',
      'from-rose-500 to-pink-600 text-white',
      'from-sky-500 to-blue-600 text-white',
    ];
    return gradients[idx];
  };

  const gradientClass = getGradientClass(name);

  // Filter out any image-specific layout classes for fallback
  const fallbackClassName = className
    .replace('object-cover', '')
    .trim();

  if (hasError || !src) {
    return (
      <div
        id={id}
        className={`flex items-center justify-center font-extrabold select-none bg-gradient-to-br ${gradientClass} ${fallbackClassName}`}
        style={{ contentVisibility: 'auto' }}
        title={`${name} (Initials Placeholder)`}
      >
        <span className="text-[11px] sm:text-xs tracking-tight">{initials}</span>
      </div>
    );
  }

  return (
    <img
      id={id}
      src={src}
      alt={name}
      onError={() => {
        console.warn(`Failed to load avatar image: ${src}. Falling back to initials.`);
        setHasError(true);
      }}
      className={className}
      referrerPolicy="no-referrer"
    />
  );
}
