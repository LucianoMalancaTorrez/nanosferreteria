import ArticuloBlog from '@/components/ArticuloBlog';

export function generateStaticParams() {
  return [{ slug: '_' }];
}

export default function Page() {
  return <ArticuloBlog />;
}
