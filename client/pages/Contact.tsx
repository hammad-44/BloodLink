import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    console.log("Contact form submitted", payload);
    toast.success("Thanks! We'll get back to you within 24 hours.");
    e.currentTarget.reset();
  };

  return (
    <div className="container py-12 space-y-10">
      <section className="rounded-xl border p-6 bg-gradient-to-br from-accent/40 to-transparent">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Contact BloodLink</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">Have questions, feature ideas, or partnership requests? Fill the form or use the details below.</p>
      </section>
      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-xl border p-6 bg-card">
          <h3 className="font-semibold text-lg">Write to us</h3>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <Input name="name" placeholder="Your name" required />
              <Input type="email" name="email" placeholder="you@example.com" required />
            </div>
            <Input name="subject" placeholder="Subject" required />
            <Textarea name="message" placeholder="Your message" rows={6} required />
            <div className="flex justify-end"><Button type="submit">Send message</Button></div>
          </form>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border p-4 bg-card flex items-start gap-3"><Mail className="h-5 w-5 mt-0.5" /><div><div className="font-medium">Email</div><div className="text-sm text-muted-foreground">support@bloodlink.example</div></div></div>
          <div className="rounded-xl border p-4 bg-card flex items-start gap-3"><Phone className="h-5 w-5 mt-0.5" /><div><div className="font-medium">Phone</div><div className="text-sm text-muted-foreground">+92 (000) 123-4567</div></div></div>
          <div className="rounded-xl border p-4 bg-card flex items-start gap-3"><MapPin className="h-5 w-5 mt-0.5" /><div><div className="font-medium">Address</div><div className="text-sm text-muted-foreground">Karachi, Pakistan</div></div></div>
          <div className="rounded-xl border p-4 bg-card flex items-start gap-3"><Clock className="h-5 w-5 mt-0.5" /><div><div className="font-medium">Hours</div><div className="text-sm text-muted-foreground">Mon–Fri: 9:00–18:00 PKT</div></div></div>
        </div>
      </section>
      <section className="rounded-xl border p-6 bg-card">
        <h3 className="font-semibold text-lg">Our commitment</h3>
        <p className="text-sm text-muted-foreground mt-2">We aim to respond within 24 hours. For urgent medical concerns, contact local emergency services immediately.</p>
      </section>
    </div>
  );
}
