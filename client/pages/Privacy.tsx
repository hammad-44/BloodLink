export default function PrivacyPage() {
  return (
    <div className="container py-12 space-y-8">
      <header className="rounded-xl border p-6 bg-gradient-to-br from-accent/40 to-transparent">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">Your privacy matters. This page explains what we collect, why, and how we protect it.</p>
      </header>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">What we collect</h2>
        <ul className="mt-2 text-sm text-muted-foreground list-disc pl-6 space-y-1">
          <li>Basic profile: name, role (donor/recipient), blood group, city, phone</li>
          <li>Availability indicators and last donation date from donors</li>
          <li>Chat metadata (timestamps, participants) to facilitate messaging</li>
        </ul>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">How we use data</h2>
        <ul className="mt-2 text-sm text-muted-foreground list-disc pl-6 space-y-1">
          <li>Match recipients with nearby compatible donors</li>
          <li>Provide real-time chat between recipients and donors</li>
          <li>Improve safety by tracking donor availability windows</li>
        </ul>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Your controls</h2>
        <ul className="mt-2 text-sm text-muted-foreground list-disc pl-6 space-y-1">
          <li>Update or delete your profile anytime via Dashboard</li>
          <li>Toggle donor availability and manage location visibility</li>
          <li>Request data export or removal by contacting support</li>
        </ul>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Security</h2>
        <p className="text-sm text-muted-foreground mt-2">We rely on Firebase Authentication, Firestore, and Realtime Database. We limit stored data to essentials and apply role-based access rules on client side. Do not share sensitive medical details in chat.</p>
      </section>
      <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
    </div>
  );
}
