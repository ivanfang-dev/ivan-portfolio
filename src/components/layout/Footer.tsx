import React from 'react';
import CopyEmailButton from '../ui/CopyEmailButton';
import TextLink from '../ui/TextLink';

const EMAIL = 'ivanfang@ucla.edu';

const Footer: React.FC = () => (
  <footer id="contact" className="bg-white pb-20 pt-24 font-hanken text-black sm:pb-28 sm:pt-36">
    <div className="mx-auto max-w-[1168px] px-6">
      <h2 className="font-hanken text-[clamp(1.375rem,2.3vw,2rem)] font-medium leading-[1.28] tracking-[-0.018em]">
        Email is the best way to reach me.
      </h2>
      <a
        href={`mailto:${EMAIL}`}
        className="mt-2 inline-block py-1 text-[clamp(2rem,9.2vw,7.5rem)] font-semibold leading-[1.15] tracking-[-0.045em] decoration-[0.05em] underline-offset-[0.12em] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
      >
        {EMAIL}
      </a>
      <div className="mt-7 flex flex-wrap gap-x-5 sm:gap-x-8">
        <CopyEmailButton email={EMAIL} />
        <TextLink href="https://linkedin.com/in/ivan-fang-dev">LinkedIn</TextLink>
        <TextLink href="https://github.com/ivanfang-dev">GitHub</TextLink>
      </div>
    </div>
  </footer>
);

export default Footer;
