import React from 'react';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

export const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
      isActive
        ? 'bg-primary/20 text-primary border border-primary/20'
        : 'text-textMuted hover:text-white hover:bg-surfaceHighlight'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);