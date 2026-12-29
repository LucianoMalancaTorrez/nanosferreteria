/** Sitio 100% estático: se publica en Firebase Hosting, los datos se leen desde Firestore. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
