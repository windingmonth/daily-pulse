import DigestPortal from '@/components/DigestPortal';
import { loadAllDigests } from '@/lib/digests';

export const dynamic = 'force-static';

export default function HomePage() {
  const issues = loadAllDigests();
  return <DigestPortal issues={issues} />;
}
