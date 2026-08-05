import "./globals.css";

export const metadata = {
  title: "Meridian Health — Hospital Management System",
  description: "Patient care, scheduling, and records in one place.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
