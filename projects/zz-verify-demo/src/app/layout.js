import './globals.css';

export const metadata = {
  title: 'Task Tracker Lite',
  robots: { index: false, follow: false },
};

// Phone-width support (NFR-002): the page scales to the device width.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
