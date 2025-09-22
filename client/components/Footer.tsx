import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Footer() {
  const [donorCount, setDonorCount] = useState<number>(0);

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "donor"));
        const snapshot = await getDocs(q);
        setDonorCount(snapshot.size); // number of donor documents
      } catch (err) {
        console.error("Error fetching donor count:", err);
      }
    };
    fetchDonors();
  }, []);

  return (
    <footer className="mt-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Main Footer */}
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-rose-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-extrabold text-xl bg-gradient-to-r from-rose-400 to-red-400 bg-clip-text text-transparent">
                  BloodLink
                </div>
                <div className="text-xs text-gray-400">Save Lives Together</div>
              </div>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              Connecting blood donors and recipients through real-time chat, 3D mapping, and verified profiles. Making blood donation accessible and efficient.
            </p>
            <div className="flex space-x-4">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors cursor-pointer">
                <Facebook className="h-4 w-4" />
              </div>
              <div className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors cursor-pointer">
                <Twitter className="h-4 w-4" />
              </div>
              <div className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-colors cursor-pointer">
                <Instagram className="h-4 w-4" />
              </div>
              <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors cursor-pointer">
                <Youtube className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-4">
            <div className="font-bold text-lg text-rose-400">Platform</div>
            <ul className="space-y-3 text-sm">
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/donors">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Find Donors</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/request">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Request Blood</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/chat">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Live Chat</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/dashboard">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Dashboard</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-4">
            <div className="font-bold text-lg text-rose-400">Company</div>
            <ul className="space-y-3 text-sm">
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/about">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>About Us</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/contact">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Contact</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/faq">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>FAQ</span>
                </Link>
              </li>
              <li>
                <Link className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2 group" to="/careers">
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span>Careers</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="space-y-4">
            <div className="font-bold text-lg text-rose-400">Get in Touch</div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3 text-gray-300">
                <Mail className="h-4 w-4 text-rose-400" />
                <span>support@bloodlink.com</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <Phone className="h-4 w-4 text-rose-400" />
                <span>+92 300 1234567</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <MapPin className="h-4 w-4 text-rose-400" />
                <span>Lahore, Pakistan</span>
              </div>
            </div>
            <div className="pt-4 space-y-2">
              <div className="font-semibold text-gray-200">Legal</div>
              <div className="flex flex-col space-y-1 text-sm">
                <Link className="text-gray-400 hover:text-white transition-colors" to="/privacy">
                  Privacy Policy
                </Link>
                <Link className="text-gray-400 hover:text-white transition-colors" to="/terms">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="border-t border-gray-700 bg-gray-800/50">
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-2">
              <div className="text-2xl font-bold text-rose-400">  {donorCount > 0 ? donorCount : "—"}</div>
              <div className="text-sm text-gray-400">Registered Donors</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-red-400">500+</div>
              <div className="text-sm text-gray-400">Lives Saved</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-pink-400">250+</div>
              <div className="text-sm text-gray-400">Cities Covered</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-orange-400">24/7</div>
              <div className="text-sm text-gray-400">Support Available</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700 bg-gray-900">
        <div className="container py-4">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
            <div className="text-xs text-gray-400">
              © {new Date().getFullYear()} BloodLink. All rights reserved. Made with ❤️ for humanity.
            </div>
            <div className="flex items-center space-x-4 text-xs text-gray-400">
              <span>🔒 Secure & Private</span>
              <span>✅ Verified Platform</span>
              <span>🚀 Fast & Reliable</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}