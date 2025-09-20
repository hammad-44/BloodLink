export default function TermsPage() {
  return (
    <div className="container py-12 space-y-8">
      <header className="rounded-xl border p-6 bg-gradient-to-br from-accent/40 to-transparent">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Terms of Service</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">Please read these terms carefully before using BloodLink.</p>
      </header>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Acceptance of Terms</h2>
        <p className="text-sm text-muted-foreground mt-2">By accessing or using BloodLink, you agree to be bound by these Terms.</p>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">User Responsibilities</h2>
        <ul className="mt-2 text-sm text-muted-foreground list-disc pl-6 space-y-1">
          <li>Provide accurate information in your profile</li>
          <li>Use respectful language in chat; no spam or harassment</li>
          <li>Follow medical guidance and local laws for donation</li>
        </ul>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Donor & Recipient Expectations</h2>
        <ul className="mt-2 text-sm text-muted-foreground list-disc pl-6 space-y-1">
          <li>Coordinate meetings in safe, approved facilities</li>
          <li>Donors may donate whole blood no more than every 90 days</li>
          <li>Either party can end communication at any time</li>
        </ul>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Limitation of Liability</h2>
        <p className="text-sm text-muted-foreground mt-2">BloodLink provides software to connect users and is not a healthcare provider. Use at your own risk.</p>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h2 className="font-semibold text-lg">Changes</h2>
        <p className="text-sm text-muted-foreground mt-2">We may update these Terms; continued use indicates acceptance.</p>
      </section>
      <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
    </div>
  );
}
