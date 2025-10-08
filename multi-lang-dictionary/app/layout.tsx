import type { Metadata } from 'next';
import './styles.css';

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
            <body className="font-sans bg-gradient-to-b from-slate-50 to-white text-slate-900 antialiased">
                {children}
            </body>
        </html>
    );
}
