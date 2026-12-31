import React from 'react';
import { ExplosiveImage } from '../index';
import { scrollToSection } from '../../utils/smoothScroll';

const About: React.FC = () => (
  <section id="about" className="bg-white py-24 font-hanken text-black sm:py-36">
    <div className="mx-auto grid max-w-[1168px] items-center gap-24 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-24">
      <div>
        <h2 className="font-hanken text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
          I’m from Singapore, now at UCLA.
        </h2>
        <div className="mt-8 max-w-[33em] space-y-5 text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
          <p>
            In 2025 I started LionCity Tutors, which matches families in Singapore with tutors.
          </p>
          <p>
            I like building software that solves a real problem for someone. On campus, I’m the tech lead for
            MentorSEAS, which pairs new engineering students with mentors.
          </p>
          <p>When I’m not coding or studying, I’m usually reading, or doomscrolling in bed.</p>
        </div>
        <button
          type="button"
          onClick={() => scrollToSection('contact')}
          className="mt-6 inline-flex min-h-11 items-center text-lg underline decoration-1 underline-offset-[5px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
        >
          Get in touch
        </button>
      </div>

      <ExplosiveImage
        src={`${import.meta.env.BASE_URL}ivan-photo.webp`}
        alt="Ivan Fang holding a fluffy white dog"
        className="mx-auto w-full max-w-md"
        explosionThreshold={5}
        surpriseImage={`${import.meta.env.BASE_URL}ivan-surprise.webp`}
        objectFit="contain"
      />
    </div>
  </section>
);

export default About;
