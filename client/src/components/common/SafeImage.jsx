import React, { useState } from 'react';

// Clean inline SVG fallback so no image ever renders as a broken icon
const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F0FDFA"/>
      <rect x="340" y="210" width="120" height="120" rx="24" fill="#CCFBF1"/>
      <path d="M400 238v64M368 270h64" stroke="#0F766E" stroke-width="14" stroke-linecap="round"/>
      <text x="400" y="380" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#0F766E">Shri Sai Medical</text>
      <text x="400" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#475569">Kasba, Baramati</text>
    </svg>`
  );

/**
 * Image component with automatic fallback handler in case an asset fails to load.
 */
export default function SafeImage({ src, alt, className = '', ...props }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  const handleError = () => {
    if (imgSrc !== FALLBACK_SVG) {
      setImgSrc(FALLBACK_SVG);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={handleError}
      className={`object-cover ${className}`}
      loading="lazy"
      {...props}
    />
  );
}
