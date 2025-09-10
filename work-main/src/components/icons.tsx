import React from 'react';

export const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 20"
    width="150"
    height="30"
    {...props}
  >
    <style>
      {`.text-logo { font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 700; fill: hsl(var(--primary)); }
        .dark .text-logo { fill: hsl(var(--primary-foreground)); }
      `}
    </style>
    <text x="0" y="15" className="text-logo">
      SilkRoad Elegance
    </text>
  </svg>
);
