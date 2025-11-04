export default function Navbar() {
  return (
    <nav className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
      <div className="mx-auto flex h-12 max-w-5xl items-center gap-4 px-4">
        <a href="/" className="font-medium">
          Todo Connect
        </a>
        <div className="ml-auto flex gap-3 text-sm">
          <a href="/tasks/shared">Shared</a>
          <a href="/tasks/private">Private</a>
          <a href="/rewards">Rewards</a>
          <a href="/mood">Mood</a>
          <a href="/link-partner">Link</a>
          <a href="/login">Login</a>
        </div>
      </div>
    </nav>
  );
}
