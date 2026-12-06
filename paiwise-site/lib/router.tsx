// A tiny client-side router: real <a href> links (good for SEO and middle-click),
// browser back/forward support, scroll-to-section for links like /services#payroll,
// and per-page titles and descriptions.

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface RouterState {
  path: string;
  hash: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterState>({ path: '/', hash: '', navigate: () => undefined });

const cleanPath = (p: string) => (p.replace(/\/+$/, '') || '/').toLowerCase();

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loc, setLoc] = useState(() => ({
    path: cleanPath(window.location.pathname),
    hash: window.location.hash.replace('#', ''),
  }));

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    if (url.origin !== window.location.origin) {
      window.location.href = to;
      return;
    }
    const next = { path: cleanPath(url.pathname), hash: url.hash.replace('#', '') };
    if (url.pathname + url.hash !== window.location.pathname + window.location.hash) {
      window.history.pushState(null, '', url.pathname + url.hash);
    }
    setLoc(next);
  }, []);

  useEffect(() => {
    const onPop = () =>
      setLoc({ path: cleanPath(window.location.pathname), hash: window.location.hash.replace('#', '') });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Scroll to the section named in the hash, or to the top of a new page.
  useEffect(() => {
    const id = loc.hash;
    const t = window.setTimeout(() => {
      const el = id ? document.getElementById(id) : null;
      if (el) el.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }, 30);
    return () => window.clearTimeout(t);
  }, [loc]);

  return <RouterContext.Provider value={{ ...loc, navigate }}>{children}</RouterContext.Provider>;
};

export const useRouter = () => useContext(RouterContext);

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

export const Link: React.FC<LinkProps> = ({ to, onClick, children, ...rest }) => {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
};

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'description');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `https://www.sumitwise.com${window.location.pathname}`);
  }, [title, description]);
}
