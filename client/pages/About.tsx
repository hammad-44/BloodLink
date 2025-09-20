export default function AboutPage() {
  return (
    <div className="container py-12 space-y-10" aria-label="About BloodLink">
      <section className="max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">About BloodLink</h1>
        <p className="mt-4 text-muted-foreground">
          BloodLink is a community-driven platform that connects people in need with nearby donors. We focus on speed, privacy, and trust.
        </p>
      </section>
      <section className="grid md:grid-cols-3 gap-6">
        <div className="rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">Privacy First</h3>
          <p className="mt-2 text-sm text-muted-foreground">We store only essential profile information. Chat is direct between donor and recipient.</p>
        </div>
        <div className="rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">Real-time Chat</h3>
          <p className="mt-2 text-sm text-muted-foreground">Coordinate donation logistics instantly with in-app messaging.</p>
        </div>
        <div className="rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">3D Maps</h3>
          <p className="mt-2 text-sm text-muted-foreground">Visualize donors on a modern 3D map for quick decision making.</p>
        </div>
      </section>
      <section className="rounded-xl border p-6">
        <h3 className="font-semibold text-lg">Eligibility & Safety</h3>
        <ul className="mt-3 list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Donate whole blood every 3 months (90 days) at most.</li>
          <li>Be well-rested and hydrated; bring a valid ID.</li>
          <li>If you feel unwell, postpone donation.</li>
        </ul>
      </section>
      <section className="grid md:grid-cols-3 gap-6" aria-label="Values">
        {[{t:"Trusted Community",d:"Profiles are verified by email and completed by users."},{t:"Open Source",d:"This MVP is built with React, Tailwind and Firebase."},{t:"Fast & Lightweight",d:"Optimized for quick access in emergencies."}].map((f,i)=> (
          <div key={i} className="rounded-xl border p-6 bg-card">
            <h3 className="font-semibold text-lg">{f.t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
          </div>
        ))}
      </section>
      <section className="rounded-xl border p-6 bg-card" aria-label="Mission">
        <h3 className="font-semibold text-lg">Our Mission</h3>
        <p className="mt-2 text-sm text-muted-foreground">We aim to reduce time-to-match for recipients by surfacing nearby compatible donors and enabling instant communication.</p>
      </section>
      <section className="grid md:grid-cols-2 gap-6" aria-label="Team">
        <div className="rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">Team</h3>
          <ul className="mt-3 space-y-3 text-sm">
            {[{n:"Hammad Haider",r:"Founder"},{n:"Ali Raza",r:"Engineer"},{n:"Sara Khan",r:"Designer"}].map((m,i)=> (
              <li key={i} className="flex items-center justify-between"><span className="font-medium">{m.n}</span><span className="text-muted-foreground">{m.r}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">Milestones</h3>
          <ol className="mt-3 text-sm space-y-2">
            <li><span className="font-medium">2025</span> — MVP launched in Pakistan</li>
            <li><span className="font-medium">2026</span> — 10k+ donors onboarded</li>
            <li><span className="font-medium">2027</span> — Nationwide hospital partnerships</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
