'use client';

import { usePathname } from 'next/navigation';

/** El panel de administración tiene su propio marco: sin encabezado ni pie del sitio. */
export default function SoloPublico({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith('/admin') ? null : <div className="print:hidden">{children}</div>;
}
