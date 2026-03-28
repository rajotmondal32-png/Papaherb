import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 'md' }) => {
  const sizes = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-20'
  };

  return (
    <div className={`${sizes[size]} ${className} flex items-center justify-center`}>
      <svg 
        viewBox="0 0 320 240" 
        className="h-full w-auto"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <text
          x="50%"
          y="85"
          textAnchor="middle"
          filter="url(#shadow)"
          style={{
            fontFamily: '"Inter", sans-serif',
            fontWeight: 900,
            fontSize: '80px',
            stroke: '#000000',
            strokeWidth: '8px',
            fill: '#FFFFFF',
            strokeLinejoin: 'round',
            paintOrder: 'stroke',
            letterSpacing: '-0.06em'
          }}
        >
          PAPA
        </text>
        <text
          x="50%"
          y="170"
          textAnchor="middle"
          filter="url(#shadow)"
          style={{
            fontFamily: '"Inter", sans-serif',
            fontWeight: 900,
            fontSize: '80px',
            stroke: '#000000',
            strokeWidth: '8px',
            fill: '#FFFFFF',
            strokeLinejoin: 'round',
            paintOrder: 'stroke',
            letterSpacing: '-0.06em'
          }}
        >
          HERB
        </text>
      </svg>
    </div>
  );
};
