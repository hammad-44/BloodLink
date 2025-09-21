import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle, Users, Heart, Shield, MessageCircle } from "lucide-react";

export default function FAQPage() {
  const general = [
    { q: "What is BloodLink?", a: "BloodLink is a digital platform that connects blood recipients with nearby compatible donors using verified profiles, smart search filters, real-time chat, and interactive maps." },
    { q: "Is BloodLink free to use?", a: "Yes, BloodLink is completely free for both donors and recipients. Our mission is to make blood donation accessible to everyone." },
    { q: "How do I get started?", a: "Simply create an account, complete your profile with your blood type and location, and start searching for donors or make yourself available to help others." }
  ];
  
  const donors = [
    { q: "How often can I donate blood?", a: "We recommend a 90-day interval between whole blood donations for safety. Our app automatically manages your availability window based on your last donation date." },
    { q: "How do I appear on the map?", a: "Add your approximate latitude and longitude coordinates in your Dashboard profile. This helps recipients find donors in their area while maintaining your privacy." },
    { q: "Can I control my visibility?", a: "Yes! You can toggle your availability on/off anytime from your dashboard. When unavailable, you won't appear in search results." }
  ];
  
  const safety = [
    { q: "Where should donors and recipients meet?", a: "Always meet at licensed hospitals, blood banks, or certified donation centers. Never meet at private locations. Bring valid government-issued ID." },
    { q: "What information should I share in chat?", a: "Keep messages focused on logistics like meeting time, location, and blood type confirmation. Avoid sharing sensitive medical or personal information." },
    { q: "How is my privacy protected?", a: "We use minimal data collection, encrypted communications, and role-based access. Your exact location and personal details are never shared without your consent." }
  ];

  const renderItems = (arr: {q:string; a:string}[]) => arr.map((f, i) => (
    <AccordionItem key={i} value={`${i}`}>
      <AccordionTrigger className="text-left hover:text-blue-600 transition-colors">{f.q}</AccordionTrigger>
      <AccordionContent className="text-gray-700 leading-relaxed">{f.a}</AccordionContent>
    </AccordionItem>
  ));

  return (
    <div className="container py-12 space-y-12">
      {/* Header */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
          <HelpCircle className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-800">Help Center</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Frequently Asked <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Questions</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Find quick answers about BloodLink. Need more help? Visit our Contact page.
        </p>
      </section>

      {/* FAQ Sections */}
      <div className="space-y-8">
        {[
          {
            icon: MessageCircle,
            title: "General",
            description: "About the platform and account basics",
            items: general,
            color: "from-blue-500 to-cyan-500"
          },
          {
            icon: Heart,
            title: "For Donors",
            description: "Donation frequency, availability, and safety guidelines",
            items: donors,
            color: "from-red-500 to-pink-500"
          },
          {
            icon: Shield,
            title: "Safety & Privacy",
            description: "Best practices for meeting and data protection",
            items: safety,
            color: "from-green-500 to-emerald-500"
          }
        ].map((section, index) => (
          <section key={index} className="grid md:grid-cols-4 gap-6">
            <div className="md:col-span-1 bg-white rounded-2xl border p-6 h-fit">
              <div className={`w-12 h-12 bg-gradient-to-r ${section.color} rounded-xl flex items-center justify-center mb-4`}>
                <section.icon className="h-6 w-6 text-white" />
              </div>
              <div className="font-bold text-lg text-gray-900 mb-2">{section.title}</div>
              <p className="text-sm text-gray-600">{section.description}</p>
            </div>
            <div className="md:col-span-3 bg-white rounded-2xl border p-6">
              <Accordion type="single" collapsible className="space-y-2">
                {renderItems(section.items)}
              </Accordion>
            </div>
          </section>
        ))}
      </div>

      {/* Still Need Help */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 text-center border border-blue-100">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <h3 className="font-bold text-2xl text-gray-900">Still Need Help?</h3>
          <p className="text-gray-700">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button className="px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:shadow-md transition-shadow">
              Contact Support
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg font-semibold hover:shadow-md transition-shadow">
              Live Chat
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
