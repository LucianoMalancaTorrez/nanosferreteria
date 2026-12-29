'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Último tramo de la URL. Los productos creados desde el panel no tienen página
 * generada: Hosting sirve la plantilla `_` y el slug real sale de la dirección.
 */
export function useParams() {
  const pathname = usePathname();
  const [slug, setSlug] = useState('');
  useEffect(() => {
    setSlug(decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() ?? ''));
  }, [pathname]);
  return slug;
}
