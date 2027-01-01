import { Navbar, DotsHero, About, Projects, Experience, Resume, Footer } from './components';
import { useScrollSpy } from './hooks';
import { scrollToTop } from './utils/smoothScroll';
import { motion, useScroll } from 'framer-motion';

function App() {
  const activeSection = useScrollSpy(['hero', 'about', 'projects', 'experience', 'resume']);
  const { scrollYProgress } = useScroll();

  return (
    <div className="min-h-screen bg-canvas">
      {/* Scroll progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-black origin-left z-[60]"
        style={{ scaleX: scrollYProgress }}
      />

      <Navbar />

      <main className="relative">
        <DotsHero />
        <About />
        <Projects />
        <Experience />
        <Resume />
      </main>

      <Footer />

      {/* Scroll to top */}
      <motion.button
        className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8 grid place-items-center h-12 w-12 rounded-full border border-black/20 bg-white text-black transition-colors hover:border-black"
        onClick={() => scrollToTop({ duration: 400 })}
        initial={{ opacity: 0, scale: 0 }}
        animate={{
          opacity: activeSection !== 'hero' ? 1 : 0,
          scale: activeSection !== 'hero' ? 1 : 0,
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Scroll to top"
        aria-hidden={activeSection === 'hero'}
        tabIndex={activeSection === 'hero' ? -1 : undefined}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </motion.button>
    </div>
  );
}

export default App;
