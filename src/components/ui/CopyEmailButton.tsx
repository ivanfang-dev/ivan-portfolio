import React, { useEffect, useRef, useState } from 'react';

export interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

type Status = 'idle' | 'copied' | 'failed';

/** Clipboard API first; the hidden-textarea fallback covers insecure origins and older Safari. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

/**
 * For everyone whose mail client isn't their default mailto handler (most
 * recruiters on webmail). The label itself confirms the copy, and it's also
 * announced to screen readers.
 */
const CopyEmailButton: React.FC<CopyEmailButtonProps> = ({ email, className = '' }) => {
  const [status, setStatus] = useState<Status>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = async () => {
    const ok = await copyText(email);
    setStatus(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), ok ? 2400 : 5000);
  };

  const label = { idle: 'Copy email', copied: 'Copied 👋', failed: 'Couldn’t copy' }[status];

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-11 min-w-[6.5rem] items-center text-lg underline decoration-1 underline-offset-[5px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${className}`}
      >
        {label}
      </button>
      <span role="status" className="sr-only">
        {status === 'copied'
          ? 'Email address copied.'
          : status === 'failed'
            ? `Couldn't copy. The address is ${email}.`
            : ''}
      </span>
    </>
  );
};

export default CopyEmailButton;
