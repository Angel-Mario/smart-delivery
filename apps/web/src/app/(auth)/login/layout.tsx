export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center dark:bg-linear-to-br dark:from-stone-800 dark:to-stone-900">
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
