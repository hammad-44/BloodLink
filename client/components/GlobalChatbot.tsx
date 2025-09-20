import { useLocation } from "react-router-dom";
import Chatbot from "@/components/Chatbot";

const EXCLUDE = ["/chat", "/auth"]; // hide where not needed

export default function GlobalChatbot() {
  const { pathname } = useLocation();
  if (EXCLUDE.some((p) => pathname.startsWith(p))) return null;
  return <Chatbot />;
}
