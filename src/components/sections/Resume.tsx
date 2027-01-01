import React from 'react';
import SectionTitle from '../ui/SectionTitle';
import TextLink from '../ui/TextLink';
import previewUrl from '../../assets/resume-preview.webp';

const RESUME_URL = `${import.meta.env.BASE_URL}Ivan_Fang_Resume.pdf`;

/* Page 1 rasterized from the PDF — regenerate with `npm run resume:preview`
   after replacing the PDF, and update the dimensions below if the page size
   changes. Imported rather than referenced from public/ so the built URL is
   content-hashed: swap the PDF and the filename changes, so no visitor gets a
   cached copy of the old sheet. Rendering a flat image instead of pdf.js keeps
   this section free of react-pdf, which measured +125KB gzipped in the main
   bundle plus a 282KB gzipped worker; the real PDF is one click away. */
const PREVIEW_W = 1520;
const PREVIEW_H = 1967;

/** The resume, readable on the page. Clicking the sheet opens the real PDF. */
const Resume: React.FC = () => (
  <section id="resume" className="bg-white py-24 font-hanken text-black sm:py-36">
    <div className="mx-auto grid max-w-[1168px] gap-x-8 gap-y-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,52rem)]">
      <div>
        <SectionTitle>Resume</SectionTitle>
        <p className="mt-4 flex flex-wrap gap-x-7 lg:flex-col lg:items-start">
          <TextLink href={RESUME_URL}>Open the PDF</TextLink>
          <TextLink href={RESUME_URL} download="Ivan_Fang_Resume.pdf">
            Download it
          </TextLink>
        </p>
      </div>
      <a
        href={RESUME_URL}
        aria-label="Open Ivan Fang's resume PDF"
        className="block border border-black/15 transition-colors hover:border-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
      >
        <img
          src={previewUrl}
          width={PREVIEW_W}
          height={PREVIEW_H}
          loading="lazy"
          decoding="async"
          alt="Resume of Ivan Fang: B.S. Computer Science at UCLA, software engineering internships at Amazon, Intelligence Cubed and Archimedes Holdings, and founder of LionCity Tutors."
          className="block h-auto w-full"
        />
      </a>
    </div>
  </section>
);

export default Resume;
