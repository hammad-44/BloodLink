import { FileText, Shield, Users, AlertTriangle, Scale, CheckCircle } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="container py-12 space-y-12">
      {/* Header */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full border border-green-200">
          <Scale className="h-4 w-4 text-green-600" />
          <span className="text-sm font-semibold text-green-800">Legal Terms</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Terms of <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Service</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Please read these terms carefully before using BloodLink. By accessing our platform, you agree to be bound by these terms.
        </p>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()} • Effective immediately
        </div>
      </section>

      {/* Terms Sections */}
      <div className="space-y-8">
        {[
          {
            icon: CheckCircle,
            title: "Acceptance of Terms",
            color: "from-blue-500 to-cyan-500",
            content: [
              "By creating an account or using BloodLink, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.",
              "These terms constitute a legally binding agreement between you and BloodLink.",
              "If you do not agree to these terms, you must not use our platform."
            ]
          },
          {
            icon: Users,
            title: "User Responsibilities",
            color: "from-green-500 to-emerald-500",
            content: [
              "Provide accurate and truthful information in your profile and blood requests",
              "Use respectful and appropriate language in all communications",
              "Follow all applicable laws and medical guidelines for blood donation",
              "Respect other users' privacy and personal information",
              "Report any suspicious or inappropriate behavior to our support team"
            ]
          },
          {
            icon: Shield,
            title: "Donor & Recipient Guidelines",
            color: "from-red-500 to-pink-500",
            content: [
              "Always meet at licensed medical facilities or approved donation centers",
              "Donors must wait at least 90 days between whole blood donations",
              "Both parties must bring valid government-issued identification",
              "Follow all medical professional guidance and safety protocols",
              "Either party may end communication at any time without explanation"
            ]
          },
          {
            icon: AlertTriangle,
            title: "Platform Limitations",
            color: "from-orange-500 to-yellow-500",
            content: [
              "BloodLink is a connection platform only - we do not provide medical services",
              "We cannot guarantee donor availability or successful blood matches",
              "Users are responsible for verifying medical compatibility independently",
              "We do not store or handle actual blood donations - only facilitate connections",
              "Emergency medical situations should always contact local emergency services"
            ]
          },
          {
            icon: FileText,
            title: "Prohibited Activities",
            color: "from-purple-500 to-indigo-500",
            content: [
              "Creating false or misleading profiles or blood requests",
              "Harassment, discrimination, or inappropriate behavior toward other users",
              "Using the platform for commercial gain or non-medical purposes",
              "Sharing false medical information or misrepresenting blood types",
              "Attempting to circumvent safety measures or platform restrictions"
            ]
          }
        ].map((section, index) => (
          <section key={index} className="bg-white rounded-2xl border shadow-lg overflow-hidden">
            <div className={`bg-gradient-to-r ${section.color} p-6`}>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <section.icon className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
              </div>
            </div>
            <div className="p-8">
              <ul className="space-y-4">
                {section.content.map((item, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {/* Important Notice */}
      <section className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl border-2 border-red-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-900">Limitation of Liability</h3>
              <div className="space-y-3 text-gray-700 leading-relaxed">
                <p>
                  <strong>Medical Disclaimer:</strong> BloodLink provides software to connect users and is not a healthcare provider, medical facility, or blood bank. We do not provide medical advice, diagnosis, or treatment.
                </p>
                <p>
                  <strong>Use at Your Own Risk:</strong> Users assume full responsibility for all medical decisions, safety precautions, and outcomes related to blood donation activities facilitated through our platform.
                </p>
                <p>
                  <strong>Emergency Situations:</strong> For life-threatening medical emergencies, immediately contact local emergency services (1122 in Pakistan) rather than relying on our platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Changes and Contact */}
      <section className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Terms Updates</h3>
          </div>
          <div className="space-y-4 text-gray-700">
            <p>We may update these Terms of Service from time to time to reflect:</p>
            <ul className="space-y-2 ml-4">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Changes in applicable laws</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>New platform features</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Enhanced safety measures</span>
              </li>
            </ul>
            <p className="text-sm">Continued use after updates indicates acceptance of new terms.</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl border p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Questions or Concerns</h3>
          </div>
          <div className="space-y-4 text-gray-700">
            <p>Need clarification on any terms?</p>
            <div className="space-y-3">
              <div>
                <div className="font-semibold">Legal Team:</div>
                <div className="text-blue-600">legal@bloodlink.example</div>
              </div>
              <div>
                <div className="font-semibold">General Support:</div>
                <div className="text-blue-600">support@bloodlink.example</div>
              </div>
              <div>
                <div className="font-semibold">Response Time:</div>
                <div>Within 72 hours for legal inquiries</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Agreement Confirmation */}
      <section className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-100 p-8 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">By Using BloodLink, You Agree</h3>
          <p className="text-gray-700 leading-relaxed">
            Your continued use of our platform constitutes acceptance of these terms and any future updates. 
            We're committed to maintaining a safe, respectful, and effective platform for connecting blood donors and recipients.
          </p>
        </div>
      </section>
    </div>
  );
}