import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 border-t bg-background">
      <div className="container py-8 grid gap-8 md:grid-cols-4">
        <div>
          <div className="font-extrabold text-lg">BloodLink</div>
          <p className="mt-2 text-sm text-muted-foreground">Connecting donors and recipients with real-time chat and maps.</p>
        </div>
        <div>
          <div className="font-semibold mb-2">Product</div>
          <ul className="space-y-1 text-sm">
            <li><Link className="hover:underline" to="/donors">Donors</Link></li>
            <li><Link className="hover:underline" to="/request">Request Blood</Link></li>
            <li><Link className="hover:underline" to="/chat">Chat</Link></li>
            <li><Link className="hover:underline" to="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Company</div>
          <ul className="space-y-1 text-sm">
            <li><Link className="hover:underline" to="/about">About</Link></li>
            <li><Link className="hover:underline" to="/contact">Contact</Link></li>
            <li><Link className="hover:underline" to="/faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Legal</div>
          <ul className="space-y-1 text-sm">
            <li><Link className="hover:underline" to="/privacy">Privacy</Link></li>
            <li><Link className="hover:underline" to="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container py-4 text-xs text-muted-foreground">© {new Date().getFullYear()} BloodLink. All rights reserved.</div>
      </div>
    </footer>
  );
}
