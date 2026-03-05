import { useEffect, useState } from "react";
import { PawPrint, MessageCircle, X } from "lucide-react";

/**
 * In-app notification toast for new chat messages.
 * Shows a pet-friendly notification in the corner when user receives a message
 * while not actively viewing the chat.
 */
interface ChatNotificationToastProps {
  senderName: string;
  petName: string;
  messagePreview: string;
  onOpenChat: () => void;
  onDismiss: () => void;
}

const ChatNotificationToast = ({
  senderName,
  petName,
  messagePreview,
  onOpenChat,
  onDismiss,
}: ChatNotificationToastProps) => {
  const [visible, setVisible] = useState(true);

  // Auto-dismiss after 6 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  if (!visible) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] animate-in slide-in-from-right-5 fade-in duration-300 max-w-sm">
      <div className="bg-card border border-border rounded-2xl shadow-xl p-4 flex gap-3 items-start">
        {/* Pet paw icon */}
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <PawPrint className="w-5 h-5 text-primary" />
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <p className="text-sm font-heading font-bold text-foreground">
            🐾 Nova mensagem sobre {petName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {senderName}
          </p>
          {/* Message preview */}
          <p className="text-xs text-foreground mt-1 truncate">
            {messagePreview}
          </p>
          {/* Open chat button */}
          <button
            onClick={() => {
              onOpenChat();
              setVisible(false);
            }}
            className="mt-2 text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            <MessageCircle className="w-3 h-3" />
            Abrir chat
          </button>
        </div>

        {/* Dismiss */}
        <button
          onClick={() => {
            setVisible(false);
            onDismiss();
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ChatNotificationToast;
