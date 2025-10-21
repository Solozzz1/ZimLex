'use client';

import Link from 'next/link';
import UserNav from './user/UserNav';

interface LayoutProps {
    children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white app-shell">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-3 group no-underline">
                            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition">
                                <span className="text-white font-bold text-lg">ML</span>
                            </div>
                            <div className="flex flex-col leading-tight">
                                <span className="text-base sm:text-lg font-bold text-slate-900">Multi-Lang Dictionary</span>
                                <span className="text-[11px] text-slate-500 hidden sm:block">Shona • Chewa • Xhosa • English</span>
                            </div>
                        </Link>

                        {/* Navigation */}
                        <nav className="flex items-center gap-1 sm:gap-2">
                            <Link
                                href="/"
                                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors no-underline"
                            >
                                Search
                            </Link>
                            <Link
                                href="/glossary"
                                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors no-underline"
                            >
                                Glossary
                            </Link>
                            <Link
                                href="/about"
                                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors no-underline"
                            >
                                About
                            </Link>
                            <Link
                                href="/admin/import"
                                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors no-underline"
                            >
                                Admin
                            </Link>
                            <UserNav />
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 app-container">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-white/60 backdrop-blur border-t mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-600">
                        <p className="text-sm">
                            Multi-Language Dictionary - Supporting Zimbabwean Indigenous Languages
                        </p>
                        <p className="text-xs mt-2 text-gray-500">
                            Built by Takudzwanashe Mashingaidze
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
