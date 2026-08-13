import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      <div className="text-8xl mb-4">🎨</div>
      <h1 className="text-4xl font-display font-bold text-white mb-2">Page Not Found</h1>
      <p className="text-slate-400 mb-6 font-body">Looks like this canvas is empty!</p>
      <Link to="/" className="btn-primary px-6 py-3">
        🏠 Go Home
      </Link>
    </div>
  );
}
