import { Shield, Eye, Lock, Database, Settings, FileText } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="container py-12 space-y-12">
      {/* Header */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
          <Shield className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-800">Privacy Protection</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Privacy <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Policy</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Your privacy matters to us. This policy explains what we collect, why we need it, and how we protect your personal information.
        </p>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()} • Effective immediately
        </div>
      </section>

      {/* Privacy Sections */}
      <div className="space-y-8">
        {[
          {
            icon: Database,
            title: "What We Collect",
            color: "from-green-500 to-emerald-500",
            items: [
              "Basic profile information: name, email, role (donor/recipient)",
              "Medical data: blood group, last donation date (donors only)",
              "Location data: city, approximate coordinates (optional)",
              "Contact information: phone number for coordination",
              "Chat metadata: timestamps and participant IDs (not message content)"
            ]
          },
          {
            icon: Eye,
            title: "How We Use Your Data",
            color: "from-blue-500 to-cyan-500",
            items: [
              "Match recipients with compatible donors in their area",
              "Enable secure real-time messaging between users",
              "Ensure donor safety by tracking availability windows",
              "Send notifications about urgent blood requests",
              "Improve platform performance and user experience"
            ]
          },
          {
            icon: Settings,
            title: "Your Privacy Controls",
            color: "from-purple-500 to-pink-500",
            items: [
              "Update or delete your profile anytime via Dashboard",
              "Control visibility by toggling donor availability status",
              "Manage location sharing and coordinate precision",
              "Request complete data export in standard formats",
              "Delete your account and all associated data permanently"
            ]
          },
          {
            icon: Lock,
            title: "Data Security",
            color: "from-orange-500 to-red-500",
            items: [
              "End-to-end encryption for all sensitive communications",
              "Firebase Authentication with industry-standard security",
              "Regular security audits and vulnerability assessments",
              "Minimal data collection - only what's essential for the service",
              "No third-party tracking or advertising networks"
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
                {section.items.map((item, i) => (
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

      {/* Data Sharing */}
      <section className="bg-gradient-to-r from-red-50 to-rose-50 rounded-2xl border-2 border-red-100 p-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">We Never Share or Sell Your Data</h3>
          <p className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
            BloodLink never shares your personal information with third parties for marketing purposes. 
            We don't sell data to advertisers or data brokers. Your information is only used to connect 
            you with compatible donors or recipients for life-saving purposes.
          </p>
        </div>
      </section>

      {/* Contact & Rights */}
      <section className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Your Rights</h3>
          </div>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              <span>Access your personal data anytime</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              <span>Correct inaccurate information</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              <span>Delete your account and data</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              <span>Export your data in portable format</span>
            </li>
          </ul>
        </div>
        
        <div className="bg-white rounded-2xl border p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Contact Us</h3>
          </div>
          <div className="space-y-4 text-gray-700">
            <p>Questions about your privacy or data?</p>
            <div className="space-y-2">
              <div className="font-semibold">Email:</div>
              <div className="text-blue-600">privacy@bloodlink.example</div>
            </div>
            <div className="space-y-2">
              <div className="font-semibold">Response Time:</div>
              <div>Within 48 hours for privacy requests</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}