'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200 px-6">
      <div className="flex items-center h-14 max-w-5xl mx-auto">
        <span className="font-semibold text-lg text-blue-700 mr-8">✈️ Trip Assistant</span>
        <div className="flex gap-1">
          <Link
            href="/"
            className={`px-4 py-2 rounded-t-md text-sm font-medium transition-colors ${
              pathname === '/'
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                : 'text-gray-600 hover:text-blue-700 hover:bg-gray-50'
            }`}
          >
            💬 Chat
          </Link>
          <Link
            href="/manager"
            className={`px-4 py-2 rounded-t-md text-sm font-medium transition-colors ${
              pathname === '/manager'
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                : 'text-gray-600 hover:text-blue-700 hover:bg-gray-50'
            }`}
          >
            📋 Manager View
          </Link>
        </div>
      </div>
    </nav>
  );
}
