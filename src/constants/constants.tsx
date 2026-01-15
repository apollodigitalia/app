

import React from 'react';

// Componente centralizado de ícones do Apollo Hub
const iconProps = {
  width: "20",
  height: "20",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const
};

export const Icons = {
  Logo: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={`${className} text-indigo-600 dark:text-white transition-colors`}>
      <