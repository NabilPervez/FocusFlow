import { Waves } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="container mx-auto flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 text-primary">
            <Waves className="h-7 w-7" />
            <h1 className="text-2xl font-headline font-bold">FocusFlow</h1>
        </Link>
      </div>
    </header>
  );
}
