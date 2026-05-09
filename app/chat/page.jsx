"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MessageCircle, Send, Loader2, Bot, User, Package } from "lucide-react";

function ChatContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm your shopping assistant. Ask me about products!",
      products: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push("/auth/login");
  }, [isAuthenticated, authLoading, router]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    setMessages((prev) => [...prev, { role: "user", content: input }]);
    setInput("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          products: data.products || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't process that.",
          products: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Shopping Assistant</h1>
              <p className="text-indigo-200 text-sm">Ask me about products</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.map((msg, idx) => (
            <div key={idx}>
              <div
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "user"
                      ? "bg-indigo-600"
                      : "bg-linear-to-br from-indigo-500 to-purple-600"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none shadow-sm border border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <p>{msg.content}</p>
                </div>
              </div>
              {msg.products?.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pl-13">
                  {msg.products.map((p) => (
                    <Link
                      key={p._id}
                      href={`/products/${p._id}`}
                      className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl border
                       border-gray-200 dark:border-gray-700 hover:border-indigo-300 transition-colors"
                    >
                      <div className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {p.title}
                        </p>
                        <p className="text-indigo-600 dark:text-indigo-400 font-semibold">
                          {p.currency} {p.price}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500
               to-purple-600 flex items-center justify-center"
              >
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div
                className="bg-white dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none 
              shadow-sm border border-gray-200 dark:border-gray-700"
              >
                <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={sendMessage} className="mt-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products..."
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 
              rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
              focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-6 py-3 bg-linear-to-r from-indigo-600 to-purple-600 text-white 
              font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700
               disabled:opacity-50 flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}




export default function ChatPage(){
    const [mounted , setMounted] = useState(false)

    useEffect(()=>{
        setMounted(true)
    },[])

    if(!mounted)
        return(
    <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
    </div>
    
        );

        return <ChatContent />;
}