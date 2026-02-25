import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { GraduationCap, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <GraduationCap className="w-10 h-10 text-primary" />
        </div>
        <div>
          <h1 className="font-display text-5xl font-bold text-primary">404</h1>
          <h2 className="font-display text-2xl font-semibold mt-2">Page Not Found</h2>
          <p className="text-muted-foreground mt-2">
            The page you're looking for doesn't exist or you don't have access to it.
          </p>
        </div>
        <Button asChild>
          <Link to="/">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
