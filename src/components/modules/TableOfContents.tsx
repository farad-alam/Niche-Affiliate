/**
 * Table of Contents Component
 * Auto-generated TOC from headings with smooth scroll
 */

'use client';

import type { FC } from 'react';
import { useEffect, useState } from 'react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  className?: string;
}

export const TableOfContents: FC<TableOfContentsProps> = ({
  className = '',
}) => {
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  // Closed by default on small screens; always open on large screens (CSS).
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Extract headings from the page
    const headings = Array.from(document.querySelectorAll('h2, h3')).map(
      (heading) => ({
        id: heading.id,
        text: heading.textContent || '',
        level: Number.parseInt(heading.tagName.substring(1)),
      })
    );

    setTocItems(headings);

    // Intersection Observer for active heading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-100px 0px -80% 0px',
      }
    );

    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  if (tocItems.length === 0) {
    return null;
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // Account for fixed header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
    setOpen(false);
  };

  return (
    <nav
      aria-label="Table of contents"
      className={`bg-gray-50 border border-gray-200 rounded-lg p-4 lg:p-6 ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="toc-list"
        className="flex w-full items-center justify-between text-left lg:pointer-events-none lg:cursor-default"
      >
        <span className="text-lg font-bold text-gray-900">
          Table of Contents
        </span>
        <span aria-hidden="true" className="text-xl text-gray-500 lg:hidden">
          {open ? '\u2212' : '+'}
        </span>
      </button>
      <ul
        id="toc-list"
        className={`mt-4 space-y-2 ${open ? 'block' : 'hidden'} lg:block`}
      >
        {tocItems.map((item) => (
          <li key={item.id} className={`${item.level === 3 ? 'ml-4' : ''}`}>
            <a
              href={`#${item.id}`}
              onClick={(e) => handleClick(e, item.id)}
              className={`block py-1 text-sm hover:text-orange-600 transition-colors ${
                activeId === item.id
                  ? 'text-orange-600 font-semibold'
                  : 'text-gray-600'
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
