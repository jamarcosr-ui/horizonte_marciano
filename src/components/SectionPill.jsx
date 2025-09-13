import React from 'react';

const SectionPill = ({ children, size = "md" }) => {
  const sizeClasses = size === "sm"
    ? "px-2 py-0.5 text-xs"
    : "px-3 py-1 text-sm";
  return (
    <p className={`inline-block font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20 ${sizeClasses}`}>
      {children}
    </p>
  );
};

export default SectionPill;
