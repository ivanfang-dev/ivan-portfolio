import React from 'react';

/** The site's one link style: plain text with a thin underline. */
const TextLink: React.FC<{ href: string; className?: string; children: React.ReactNode }> = ({
  href,
  className = '',
  children,
}) => (
  <a
    href={href}
    className={`inline-flex min-h-11 items-center text-lg underline decoration-1 underline-offset-[5px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${className}`}
  >
    {children}
  </a>
);

export default TextLink;
