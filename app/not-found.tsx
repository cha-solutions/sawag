import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-32 text-center">
        <h1 className="text-6xl font-black mb-4 font-heading text-primary">404</h1>
        <h2 className="text-3xl font-bold mb-8">Page Not Found</h2>
        <p className="text-xl text-muted-foreground mb-12 max-w-md mx-auto">
          Oops! The page you are looking for doesn't exist or has been moved.
        </p>
        <Button asChild size="lg" className="rounded-full px-12 py-8 text-xl font-bold bg-primary hover:bg-primary/90 shadow-xl">
          <Link href="/">Back to Home 🏠</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
