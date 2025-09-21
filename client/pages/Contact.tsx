import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from "lucide-react";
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
    <div className="container py-12 space-y-12">
      {/* Header */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border">
          <MessageSquare className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-800">Get In Touch</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Contact <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">BloodLink</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Have questions, feature ideas, or partnership requests? We'd love to hear from you.
        </p>
      </section>

      {/* Contact Form & Info */}
      <section className="grid md:grid-cols-3 gap-8">
        {/* Contact Form */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border shadow-lg p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <Send className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-bold text-2xl text-gray-900">Send us a message</h3>
            </div>
            
            <form onSubmit={submit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Your Name</label>
                  <Input 
                    name="name" 
                    placeholder="John Doe" 
                    required 
                    className="border-2 border-gray-200 focus:border-blue-300 rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Email Address</label>
                  <Input 
                    type="email" 
                    name="email" 
                    placeholder="john@example.com" 
                    required 
                    className="border-2 border-gray-200 focus:border-blue-300 rounded-lg"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Subject</label>
                <Input 
                  name="subject" 
                  placeholder="How can we help you?" 
                  required 
                  className="border-2 border-gray-200 focus:border-blue-300 rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Message</label>
                <Textarea 
                  name="message" 
                  placeholder="Tell us what's on your mind..." 
                  rows={6} 
                  required 
                  className="border-2 border-gray-200 focus:border-blue-300 rounded-lg resize-none"
                />
              </div>
              
              <Button 
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </form>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-6">
          {[
            {
              icon: Mail,
              title: "Email Us",
              content: "support@bloodlink.example",
              description: "We'll respond within 24 hours",
              color: "from-blue-500 to-cyan-500"
            },
            {
              icon: Phone,
              title: "Call Us",
              content: "+92 (000) 123-4567",
              description: "Mon-Fri: 9 AM - 6 PM PKT",
              color: "from-green-500 to-emerald-500"
            },
            {
              icon: MapPin,
              title: "Visit Us",
              content: "Karachi, Pakistan",
              description: "Office hours by appointment",
              color: "from-purple-500 to-pink-500"
            },
            {
              icon: Clock,
              title: "Response Time",
              content: "Within 24 hours",
              description: "Emergency? Call directly",
              color: "from-orange-500 to-red-500"
            }
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl border shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${item.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                  <div className="font-semibold text-gray-800 mb-2">{item.content}</div>
                  <div className="text-sm text-gray-600">{item.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Commitment Section */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
            <MessageSquare className="h-8 w-8 text-white" />
          </div>
          <h3 className="font-bold text-2xl text-gray-900">Our Commitment</h3>
          <p className="text-gray-700 leading-relaxed">
            We aim to respond within 24 hours to all inquiries. For urgent medical concerns, 
            please contact local emergency services immediately at <strong>1122</strong> or your nearest hospital.
          </p>
        </div>
      </section>
    </div>
  );
}