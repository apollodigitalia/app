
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
      <path d="M50 15L15 80H32L50 45L68 80H85L50 15Z" fill="currentColor"/>
      <circle cx="50" cy="85" r="8" fill="currentColor"/>
    </svg>
  ),
  Dashboard: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
  ),
  Approval: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
  ),
  AIAssistant: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9 1.9 5.8 1.9-5.8 5.8-1.9-5.8-1.9Z"/></svg>
  ),
  Production: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="9" x2="9" y1="3" y2="21"/><line x1="15" x2="15" y1="3" y2="21"/></svg>
  ),
  Admin: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
  ),
  Settings: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  Database: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
  ),
  Logout: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
  ),
  Trash: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
  ),
  Sun: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
  ),
  Moon: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
  ),
  Menu: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
  ),
  Close: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
  ),
  ArrowUp: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className} width="16" height="16"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
  ),
  ArrowDown: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className} width="16" height="16"><path d="m5 12 7 7 7-7"/><path d="M12 5v14"/></svg>
  ),
  ArrowLeft: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className} width="16" height="16"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
  ),
  ArrowRight: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className} width="16" height="16"><path d="m12 5 7 7-7 7"/><path d="M5 12h14"/></svg>
  ),
  Eye: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  EyeOff: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
  ),
  Status: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><circle cx="12" cy="12" r="10"/><path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/></svg>
  ),
  Clock: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  ),
  Crown: ({ className }: { className?: string }) => (
    <svg {...iconProps} className={className}><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z"/><path d="M12 17H7v2h10v-2h-5Z"/></svg>
  ),
};
