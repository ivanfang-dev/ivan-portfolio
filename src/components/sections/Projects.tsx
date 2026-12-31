import React from 'react';
import TextLink from '../ui/TextLink';

const BASE = import.meta.env.BASE_URL;

interface ProjectTextProps {
  name: string;
  links: { label: string; href: string }[];
  className?: string;
  children: React.ReactNode;
}

const ProjectText: React.FC<ProjectTextProps> = ({ name, links, className = '', children }) => (
  <div className={className}>
    <h3 className="font-hanken text-2xl font-semibold tracking-[-0.02em] sm:text-[1.75rem]">{name}</h3>
    <div>
      <p className="max-w-[33em] text-pretty text-lg leading-relaxed">{children}</p>
      <p className="mt-3 flex flex-wrap gap-x-7">
        {links.map((link) => (
          <TextLink key={link.href} href={link.href}>
            {link.label}
          </TextLink>
        ))}
      </p>
    </div>
  </div>
);

const Projects: React.FC = () => (
  <section id="projects" className="bg-white py-24 font-hanken text-black sm:py-36">
    <div className="mx-auto max-w-[1168px] px-6">
      <h2 className="font-hanken text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
        More things I’ve built
      </h2>

      <article className="mt-12 sm:mt-16">
        <img
          src={`${BASE}MentorSEAS.webp`}
          alt="The MentorSEAS homepage, headed Welcome to UCLA Engineering"
          width={1356}
          height={611}
          loading="lazy"
          className="h-auto w-full rounded-lg"
        />
        <ProjectText
          name="MentorSEAS"
          className="mt-7 grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          links={[
            { label: 'Visit MentorSEAS', href: 'https://mentorseas.seas.ucla.edu/' },
            { label: 'See the code', href: 'https://github.com/uclamentorseas/mentorseas-newsite' },
          ]}
        >
          MentorSEAS pairs every new UCLA engineer with an older student. I’m the tech lead, and we’re rebuilding the
          site in Next.js. I also wrote the Python tool that matched 1,144 students with 119 mentors.
        </ProjectText>
      </article>

      <div className="mt-24 grid gap-y-24 sm:mt-32 md:grid-cols-12 md:gap-x-8">
        <article className="md:col-span-7">
          <img
            src={`${BASE}ANU.webp`}
            alt="Two pixel-art characters in a circle of light, in an otherwise dark room"
            width={1040}
            height={642}
            loading="lazy"
            className="h-auto w-full rounded-lg"
          />
          <ProjectText
            name="ANU"
            className="mt-7 space-y-3"
            links={[
              { label: 'Play ANU', href: 'https://toastercosplay.itch.io/an-u' },
              { label: 'See the code', href: 'https://github.com/ivanfang-dev/ENGR1-GD-Group-Project' },
            ]}
          >
            I made this 2D adventure game with three other developers for a Unity class. It’s on itch.io if you want to
            play it.
          </ProjectText>
        </article>

        <article className="md:col-span-4 md:col-start-9">
          {/* It's a phone site, so show it on one. */}
          <div className="max-w-[17.5rem] rounded-[2.5rem] bg-black p-2.5">
            <img
              src={`${BASE}swipes.webp`}
              alt="The UCLA Meal Swipes home screen, listing two places to order from"
              width={748}
              height={1328}
              loading="lazy"
              className="h-auto w-full rounded-[1.9rem]"
            />
          </div>
          <ProjectText
            name="UCLA Meal Swipes"
            className="mt-7 space-y-3"
            links={[{ label: 'Visit the site', href: 'https://www.swipesatucla.com/' }]}
          >
            UCLA students use it to buy and sell meal swipes. I worked on the frontend in Next.js, matching UCLA’s own
            design.
          </ProjectText>
        </article>
      </div>
    </div>
  </section>
);

export default Projects;
