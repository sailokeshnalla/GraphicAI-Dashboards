import './globals.css';

export const metadata = {
  title: 'GraphicAI — Template Portal',
  description: 'Contributor and admin dashboards for template submissions',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}