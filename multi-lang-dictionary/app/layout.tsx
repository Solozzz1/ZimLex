import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './styles.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Multi-Language Dictionary',
    description: 'A comprehensive dictionary for Zimbabwean indigenous languages including Shona, Chewa, and Xhosa',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={`${inter.className} bg-gradient-to-b from-slate-50 to-white text-slate-900 antialiased`}>
                {children}
            </body>
        </html>
    );
}
