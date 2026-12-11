import "./globals.css";

export const metadata = {
  title: "Rehan Parsani | GitHub Profile Finder",
  description:
    "Discover GitHub developers, explore their profiles, and browse their repositories with Rehan Parsani's GitHub Profile Finder.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
