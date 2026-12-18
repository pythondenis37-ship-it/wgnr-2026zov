import React from 'react';

interface RegistryPanelProps {
  title: string;
  rightLabel?: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const RegistryPanel: React.FC<RegistryPanelProps> = ({
  title,
  rightLabel,
  children,
  className = '',
  bodyClassName = 'p-3',
}) => {
  return (
    <section className={`border border-[#0b5da7] bg-white ${className}`}>
      <div className="bg-[#0b5da7] text-white px-2.5 py-1.5 flex items-center justify-between gap-2 border-b border-[#00205b]">
        <h2 className="text-[11px] font-bold uppercase tracking-wider leading-tight min-w-0 break-words">
          {title}
        </h2>
        {rightLabel && (
          <span className="font-registry-mono text-[10px] text-[#ffd100] font-bold whitespace-nowrap shrink-0">
            {rightLabel}
          </span>
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
};
