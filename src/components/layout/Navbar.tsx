import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useNavigationScrollSpy } from '../../hooks/useScrollSpy';
import { scrollToSection } from '../../utils/smoothScroll';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface NavbarProps {
  className?: string;
  activeSection?: string;
}

const Navbar: React.FC<NavbarProps> = ({ className = '' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  const navItems: NavItem[] = [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'projects', label: 'Projects', href: '#projects' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'resume', label: 'Resume', href: '#resume' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ];

  // 'hero' is a sentinel: without it the spy falls back to the first item, lighting
  // up About for the whole (very tall) hero.
  const activeSection = useNavigationScrollSpy(['hero', ...navItems.map((item) => item.id)]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = async (sectionId: string) => {
    setIsMobileMenuOpen(false);
    setPendingSection(sectionId);
    try {
      await scrollToSection(sectionId);
    } finally {
      setTimeout(() => setPendingSection(null), 2000);
    }
  };

  const displayActiveSection = pendingSection || activeSection;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      // Clicks on the toggle and inside the menu are handled by those elements
      // themselves; only genuine outside clicks should close the menu.
      //
      // Test against the dispatch path, not event.target. Click is a discrete
      // event, so React commits the open and flushes this effect synchronously
      // *before* the click finishes bubbling to document — and that commit
      // swaps the hamburger icon for the close icon, detaching the <path> that
      // was clicked. contains(event.target) is therefore false for a node that
      // really did come from the toggle. composedPath() is resolved at dispatch
      // time, so it still holds the original ancestors.
      const path = event.composedPath();
      if (menuToggleRef.current && path.includes(menuToggleRef.current)) return;
      if (mobileMenuRef.current && path.includes(mobileMenuRef.current)) return;
      setIsMobileMenuOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMobileMenuOpen]);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 font-hanken transition-colors duration-300 ${
        isMobileMenuOpen ? 'bg-white' : isScrolled ? 'bg-white/85 backdrop-blur-xl' : 'bg-transparent'
      } ${className}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="mx-auto max-w-[1168px] px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.button
            onClick={() => handleNavClick('hero')}
            className="inline-flex h-11 items-center text-base font-semibold text-black"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Ivan Fang
          </motion.button>

          {/* Desktop nav */}
          <div className="-mr-3 hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const active = displayActiveSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative inline-flex h-11 items-center px-3 text-[15px] text-black decoration-1 underline-offset-[6px] hover:underline ${
                    active ? 'underline' : ''
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <motion.button
              ref={menuToggleRef}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="inline-flex items-center justify-center h-11 w-11 -mr-3.5 rounded-lg text-black"
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            id="mobile-menu"
            className="md:hidden overflow-hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="px-4 pt-2 pb-5 space-y-1 border-b border-black/15 bg-white">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full px-2 py-3 text-left text-lg text-black decoration-1 underline-offset-[6px] ${
                    displayActiveSection === item.id ? 'underline' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
