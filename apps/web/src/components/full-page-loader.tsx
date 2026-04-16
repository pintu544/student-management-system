export const FullPageLoader = ({ label = 'Loading' }: { label?: string }) => (
  <div className="flex min-h-screen items-center justify-center px-6">
    <div className="glass-panel max-w-md px-8 py-10 text-center">
      <div className="mx-auto mb-4 h-14 w-14 animate-pulse rounded-full bg-gradient-to-br from-ember-300 to-pine-300" />
      <p className="font-display text-3xl italic text-slate-800">{label}</p>
      <p className="mt-2 text-sm text-slate-500">
        Preparing the admissions workspace and syncing the latest records.
      </p>
    </div>
  </div>
);
