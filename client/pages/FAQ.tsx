import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FAQPage() {
  const general = [
    { q: "What is BloodLink?", a: "A platform that connects recipients with nearby compatible donors using profiles, search filters, chat, and maps." },
    { q: "Is BloodLink free?", a: "Yes, the MVP is free for donors and recipients." },
  ];
  const donors = [
    { q: "How often can I donate?", a: "We recommend a 90-day interval between whole blood donations. The app enforces an availability window." },
    { q: "How do I appear on the map?", a: "Add approximate latitude and longitude in your Dashboard profile." },
  ];
  const safety = [
    { q: "Where should we meet?", a: "Prefer hospitals or licensed donation centers. Bring a valid ID." },
    { q: "What should I avoid sharing?", a: "Avoid sharing sensitive medical or personal data in chat. Keep messages focused on logistics." },
  ];

  const renderItems = (arr: {q:string; a:string}[]) => arr.map((f, i) => (
    <AccordionItem key={i} value={`${i}`}>
      <AccordionTrigger>{f.q}</AccordionTrigger>
      <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
    </AccordionItem>
  ));

  return (
    <div className="container py-12 space-y-8">
      <header className="rounded-xl border p-6 bg-gradient-to-br from-accent/40 to-transparent">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">Find quick answers about BloodLink. If you need more help, visit Contact.</p>
      </header>
      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 rounded-xl border p-6 bg-card">
          <div className="font-semibold">General</div>
          <p className="text-sm text-muted-foreground mt-2">About the platform and account basics</p>
        </div>
        <div className="md:col-span-2 rounded-xl border p-6 bg-card">
          <Accordion type="single" collapsible>
            {renderItems(general)}
          </Accordion>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 rounded-xl border p-6 bg-card">
          <div className="font-semibold">Donors</div>
          <p className="text-sm text-muted-foreground mt-2">Donation frequency, availability, and maps</p>
        </div>
        <div className="md:col-span-2 rounded-xl border p-6 bg-card">
          <Accordion type="single" collapsible>
            {renderItems(donors)}
          </Accordion>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 rounded-xl border p-6 bg-card">
          <div className="font-semibold">Safety</div>
          <p className="text-sm text-muted-foreground mt-2">Best practices for meeting and sharing info</p>
        </div>
        <div className="md:col-span-2 rounded-xl border p-6 bg-card">
          <Accordion type="single" collapsible>
            {renderItems(safety)}
          </Accordion>
        </div>
      </section>
    </div>
  );
}
