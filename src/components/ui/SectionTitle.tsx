import React from 'react';

/** The heading every section after the hero opens with. */
const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-hanken text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
    {children}
  </h2>
);

export default SectionTitle;
