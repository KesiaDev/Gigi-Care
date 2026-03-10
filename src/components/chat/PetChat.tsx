import { useState, useEffect, useRef, useCallback } from "react";
import { sendEmailNotification } from "@/services/notificationService";
import {
  MessageCircle, Send, X, MoreVertical, Pencil, Trash2,
  Volume2, VolumeX, PawPrint, Check, XCircle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useChatSound } from "@/hooks/useChatSound";
import ChatNotificationToast from "./ChatNotificationToast";
import sitterConfig from "@/config/sitter";

// ─── Types ───────────────────────────────────────────────────────────────────
interface PetChatProps {
  petId: string;
  senderType: "admin" | "tutor";
  senderEmail: string;
  petName: string;
  tutorName?: string;
  tutorEmail?: string;
  sitterName?: string;
  /** Abre o chat diretamente (ex: quando tutor clica no botão Chat do pet) */
  defaultOpen?: boolean;
}

// ─── Main Component ──────────────────────────────────────────────────────────
const PetChat = ({
  petId,
  senderType,
  senderEmail,
  petName,
  tutorName = "Tutor",
  tutorEmail,
  sitterName = sitterConfig.sitterName,
  defaultOpen = false,
}: PetChatProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(defaultOpen);
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [toastData, setToastData] = useState<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { playSound, setEnabled } = useChatSound();

  // ─── Toggle sound ────────────────────────────────────────────────────────
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      setEnabled(!prev);
      return !prev;
    });
  }, [setEnabled]);

  // ─── Fetch messages when chat opens ──────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    setUnreadCount(0); // Reset unread when opened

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

    // Real-time subscription for new messages
    const channel = supabase
      .channel(`chat-${petId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `pet_id=eq.${petId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as any]);
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages", filter: `pet_id=eq.${petId}` },
        (payload) => {
          // Handle edit/delete updates in real-time
          setMessages((prev) =>
            prev.map((m) => (m.id === (payload.new as any).id ? (payload.new as any) : m))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, petId]);

  // ─── Listen for new messages when chat is CLOSED (for badge + sound + toast) ──
  useEffect(() => {
    if (open) return; // Only track when chat is closed

    const channel = supabase
      .channel(`chat-notify-${petId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `pet_id=eq.${petId}` },
        (payload) => {
          const msg = payload.new as any;
          // Only notify for messages from the other party
          if (msg.sender_type !== senderType) {
            setUnreadCount((prev) => prev + 1);
            playSound();

            // Show in-app toast notification
            setToastData({
              senderName: msg.sender_type === "admin" ? sitterName : tutorName,
              petName,
              messagePreview: msg.content?.substring(0, 60) || "",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, petId, senderType, playSound, petName, tutorName, sitterName]);

  // ─── Auto-scroll to bottom ──────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ─── Send message ───────────────────────────────────────────────────────
  const handleSend = async () => {
    if (!input.trim()) return;
    setSending(true);
    const messageContent = input.trim();
    await supabase.from("messages").insert({
      pet_id: petId,
      sender_type: senderType,
      sender_email: senderEmail,
      content: messageContent,
    } as any);
    
    // Send email notification to the other party
    if (senderType === "admin" && tutorEmail) {
      sendEmailNotification(
        tutorEmail,
        petName,
        "chat",
        `💬 Nova mensagem sobre ${petName}`,
        `${sitterName} enviou uma mensagem: "${messageContent.substring(0, 100)}${messageContent.length > 100 ? "..." : ""}"`
      );
    }
    
    setInput("");
    setSending(false);
  };
  // ─── Edit message ──────────────────────────────────────────────────────
  const handleEditSave = async (msgId: string) => {
    if (!editText.trim()) return;
    await supabase
      .from("messages")
      .update({ content: editText.trim(), edited_at: new Date().toISOString() } as any)
      .eq("id", msgId);
    setEditingId(null);
    setEditText("");
  };

  // ─── Delete message (soft delete) ──────────────────────────────────────
  const handleDelete = async (msgId: string) => {
    await supabase
      .from("messages")
      .update({ deleted: true, content: "Mensagem excluída" } as any)
      .eq("id", msgId);
  };

  // ─── Closed state: floating button with unread badge ───────────────────
  if (!open) {
    return (
      <>
        {/* In-app toast notification */}
        {toastData && (
          <ChatNotificationToast
            senderName={toastData.senderName}
            petName={toastData.petName}
            messagePreview={toastData.messagePreview}
            onOpenChat={() => {
              setToastData(null);
              setOpen(true);
            }}
            onDismiss={() => setToastData(null)}
          />
        )}

        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform z-50"
        >
          <MessageCircle className="w-6 h-6" />
          {/* Unread badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </>
    );
  }

  // ─── Open state: full chat window ──────────────────────────────────────
  return (
    <div className="fixed bottom-6 right-6 w-80 sm:w-96 h-[30rem] bg-card border border-border rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
      {/* ── Header with conversation identification ──────────────── */}
      <div className="bg-primary text-primary-foreground px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PawPrint className="w-5 h-5 opacity-80" />
            <div>
              <p className="font-heading font-bold text-sm">Chat — {petName} 🐾</p>
              <div className="flex items-center gap-2 text-[10px] opacity-80 mt-0.5">
                <span>🩺 Pet Sitter: {sitterName}</span>
                <span>•</span>
                <span>👤 Tutor: {tutorName}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {/* Sound toggle */}
            <button
              onClick={toggleSound}
              className="p-1 rounded hover:bg-primary-foreground/10 transition-colors"
              title={soundEnabled ? "Desativar som" : "Ativar som"}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-50" />
              )}
            </button>
            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-primary-foreground/10">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Messages list ──────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {messages.length === 0 && (
          <div className="text-center mt-8 space-y-2">
            <PawPrint className="w-8 h-8 mx-auto text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground">
              Nenhuma mensagem ainda. Inicie a conversa! 💬
            </p>
          </div>
        )}

        {messages.map((msg: any) => {
          const isMe = msg.sender_type === senderType;
          const isDeleted = msg.deleted;
          const isEditing = editingId === msg.id;

          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"} group`}>
              <div className="relative max-w-[75%]">
                {/* Sender label */}
                <p className={`text-[9px] mb-0.5 px-1 ${isMe ? "text-right" : "text-left"} text-muted-foreground`}>
                  {msg.sender_type === "admin" ? `🩺 ${sitterName}` : `👤 ${tutorName}`}
                </p>

                <div
                  className={`px-3 py-2 rounded-2xl text-sm ${
                    isDeleted
                      ? "bg-muted/50 text-muted-foreground italic"
                      : msg.sender_type === "admin"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}
                >
                  {/* Edit mode */}
                  {isEditing ? (
                    <div className="space-y-1">
                      <Input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleEditSave(msg.id)}
                        className="h-7 text-xs bg-background text-foreground rounded-lg"
                        autoFocus
                      />
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => handleEditSave(msg.id)}
                          className="p-0.5 rounded hover:bg-primary-foreground/20"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-0.5 rounded hover:bg-primary-foreground/20"
                        >
                          <XCircle className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p>{msg.content}</p>
                      <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : ""}`}>
                        <p className={`text-[9px] ${isMe ? "opacity-70" : "text-muted-foreground"}`}>
                          {new Date(msg.created_at).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        {/* Edited indicator */}
                        {msg.edited_at && !isDeleted && (
                          <span className={`text-[8px] ${isMe ? "opacity-60" : "text-muted-foreground"}`}>
                            • editado
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* ── Context menu (edit/delete) ── only for own messages, not deleted */}
                {isMe && !isDeleted && !isEditing && (
                  <div className="absolute top-5 -left-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-0.5 rounded-full hover:bg-muted">
                          <MoreVertical className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="left" align="start" className="min-w-[120px]">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingId(msg.id);
                            setEditText(msg.content);
                          }}
                        >
                          <Pencil className="w-3 h-3 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(msg.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-3 h-3 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* ── Input area ─────────────────────────────────────────── */}
      <div className="px-3 py-2 border-t border-border flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          placeholder="Digite sua mensagem... 🐾"
          className="rounded-xl text-sm"
        />
        <Button
          size="sm"
          className="rounded-xl px-3"
          onClick={handleSend}
          disabled={sending || !input.trim()}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default PetChat;
