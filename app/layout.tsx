import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import '../tokens.css';
import './cinema.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://seatview-cinema.taylorzhong8.chatgpt.site'),
  title: '座见｜先看视野，再买电影票',
  description: '切换上帝视角与座位视角，比较影院座位的距离、偏角和银幕占比。',
  openGraph: {
    title: '座见｜先看视野，再买电影票',
    description: '切换上帝视角与座位视角，比较影院座位的距离、偏角和银幕占比。',
    type: 'website',
    locale: 'zh_CN',
    url: '/',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '座见——先看视野，再买电影票' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '座见｜先看视野，再买电影票',
    description: '切换两种视角，比较影院座位的距离、偏角和银幕占比。',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
