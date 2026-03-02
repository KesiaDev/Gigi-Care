import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PetChatProps {
  petId: string;
  senderType: "admin" | "tutor";
  senderEmail: string;
  petName: string;
}

const PetChat = ({ petId, senderType, senderEmail, petName }: PetChatProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("pet_id", petId)
        .order("created_at", { ascending: true })
        .limit(100);
      setMessages(data || []);
    };
    fetchMessages();

    const channel = supabase
      .channel(`chat-${petId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `pet_id=eq.${petId}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new as any]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [open, petId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    setSending(true);
    await supabase.from("messages").insert({
      pet_id: petId,
      sender_type: senderType,
      sender_email: senderEmail,
      content: input.trim(),
    } as any);
    setInput("");
    setSending(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform z-50"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 sm:w-96 h-[28rem] bg-card border border-border rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-heading font-bold text-sm">Chat — {petName}</p>
          <p className="text-[10px] opacity-80">{senderType === "admin" ? "Pet Sitter" : "Tutor"}</p>
        </div>
        <button onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground text-center mt-8">Nenhuma mensagem ainda. Inicie a conversa! 💬</p>
        )}
        {messages.map((msg: any) => {
          const isMe = msg.sender_type === senderType;
          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
                isMe ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"
              }`}>
                <p>{msg.content}</p>
                <p className={`text-[9px] mt-1 ${isMe ? "opacity-70" : "text-muted-foreground"}`}>
                  {new Date(msg.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-2 border-t border-border flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          placeholder="Digite sua mensagem..."
          className="rounded-xl text-sm"
        />
        <Button size="sm" className="rounded-xl px-3" onClick={handleSend} disabled={sending || !input.trim()}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default PetChat;
