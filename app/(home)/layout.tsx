// Homepage metadata and JSON-LD live in app/page.tsx (the homepage is
// outside this route group, so schema here never rendered on it).
// This layout is a harmless passthrough kept to avoid a duplicate schema.
export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
