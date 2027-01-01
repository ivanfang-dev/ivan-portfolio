import React from 'react';
import SectionTitle from '../ui/SectionTitle';
import TextLink from '../ui/TextLink';

interface Entry {
  place: string;
  role: string;
  period?: string;
  /** One point reads as a sentence; several become bullets. */
  points: string[];
  links?: { label: string; href: string }[];
}

// The strongest two or three points each. The resume further down the page has the full detail.
const WORK: Entry[] = [
  {
    place: 'Amazon',
    role: 'Software engineering intern, AWS Marketplace Search',
    period: 'Jun – Sep 2026',
    points: [
      'I built a Java pipeline on AWS that keeps search up to date for a catalog of 350,000 documents. It replaced two older services.',
      'Changes used to take up to an hour to show up. Now they’re close to instant.',
      'I made sure an older update can’t overwrite a newer one.',
      'I set up the OpenSearch cluster for semantic search, ready to deploy in five regions.',
    ],
  },
  {
    place: 'Intelligence Cubed',
    role: 'Software engineering intern',
    period: 'Mar – Jun 2026',
    points: [
      'I led the move of the whole frontend from plain JavaScript to React and Tailwind, including the chat, pop-ups and navigation.',
      'I set up one design system for its 10+ modules, which replaced 11 old CSS files.',
    ],
  },
  {
    place: 'LionCity Tutors',
    role: 'Founder',
    period: 'Jun 2025 – now',
    points: [
      'I built the website, the API and the Telegram bot for our 400+ tutors.',
      'Parents ask for a tutor on the site, and tutors apply and update their profiles through the bot.',
      'We’ve matched over 100 families in the last three months.',
    ],
  },
  {
    place: 'Archimedes Holdings',
    role: 'Software engineering intern',
    period: 'May – Aug 2025',
    points: [
      'I built a service that keeps stock in sync between Shopify and Shopee for over 200 products, so nobody has to update it by hand.',
      'I added automated browser tests with Playwright to the build pipeline.',
    ],
  },
  {
    place: 'Singapore Armed Forces',
    role: 'National Service',
    period: '2023 – 2024',
    points: ['I served two years of mandatory national service.'],
  },
  {
    place: 'Taman Jurong Youth Network',
    role: 'Community leader',
    period: 'Jan 2022 – Mar 2023',
    points: ['I organized workshops and mentoring for over 200 young people.'],
  },
];

const EDUCATION: Entry[] = [
  {
    place: 'UCLA',
    role: 'B.S. Computer Science',
    period: 'Graduating 2028',
    points: ['My GPA is 3.78. I made the Dean’s List in Fall 2025 and have a Samueli Foundation engineering scholarship.'],
  },
  {
    place: 'Hwa Chong Institution',
    role: 'A Levels',
    period: '2020 – 2022',
    points: ['I got a perfect score, 90 out of 90.'],
  },
];

const CLUBS: Entry[] = [
  {
    place: 'MentorSEAS',
    role: 'Vice president, previously tech lead',
    points: ['I help run the mentorship program, which serves over 1,100 engineering students each year.'],
  },
  {
    place: 'ACM Dev',
    role: 'Developer',
    points: ['I helped build the application portal for ACM’s internship program, which used to run on Airtable.'],
    links: [{ label: 'See the portal', href: 'https://members.uclaacm.com/internship' }],
  },
  {
    place: 'Quantum Computing Student Association',
    role: 'Web developer',
    points: ['I built the page for their Quantum California event, and I look after the club’s main site.'],
    links: [
      { label: 'Quantum California', href: 'https://qdc-qcsa.org/quantum-california' },
      { label: 'Club site', href: 'https://www.qcsa-ucla.org/' },
    ],
  },
];

const Entries: React.FC<{ entries: Entry[] }> = ({ entries }) => (
  <ul className="space-y-14 sm:space-y-16">
    {entries.map((entry) => (
      <li key={entry.place} className="grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h3 className="font-hanken text-balance text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-[1.75rem]">
            {entry.place}
          </h3>
          <p className="mt-1.5 text-balance text-lg">{entry.role}</p>
          {entry.period && <p className="text-lg text-[#5f6368]">{entry.period}</p>}
        </div>
        <div>
          {entry.points.length > 1 ? (
            <ul className="max-w-[33em] list-disc space-y-2 pl-5 text-pretty text-lg leading-relaxed">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : (
            <p className="max-w-[33em] text-pretty text-lg leading-relaxed">{entry.points[0]}</p>
          )}
          {entry.links && (
            <p className="mt-2 flex flex-wrap gap-x-7">
              {entry.links.map((link) => (
                <TextLink key={link.href} href={link.href}>
                  {link.label}
                </TextLink>
              ))}
            </p>
          )}
        </div>
      </li>
    ))}
  </ul>
);

const Experience: React.FC = () => (
  <section id="experience" className="bg-white py-24 font-hanken text-black sm:py-36">
    <div className="mx-auto max-w-[1168px] px-6">
      <SectionTitle>Where I’ve worked</SectionTitle>
      <div className="mt-14 sm:mt-20">
        <Entries entries={WORK} />
      </div>
      <div className="mt-28 sm:mt-40">
        <SectionTitle>Where I’ve studied</SectionTitle>
      </div>
      <div className="mt-14 sm:mt-20">
        <Entries entries={EDUCATION} />
      </div>
      <div className="mt-28 sm:mt-40">
        <SectionTitle>Clubs</SectionTitle>
      </div>
      <div className="mt-14 sm:mt-20">
        <Entries entries={CLUBS} />
      </div>
    </div>
  </section>
);

export default Experience;
