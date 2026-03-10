/**
 * Lista de conversas – pets com mensagens recentes
 * Ao clicar, redireciona para o detalhe do pet (onde o chat está)
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle } from "lucide-react";

const AdminMessages = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("messages")
      .select("*, pets(name, photo_url)")
      .eq("deleted", false)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        const byPet = new Map<string, any>();
        (data || []).forEach((m: any) => {
          if (!byPet.has(m.pet_id)) {
            byPet.set(m.pet_id, { ...m, pets: m.pets });
          }
        });
        setConversations(Array.from(byPet.values()));
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Mensagens</h1>
        <p className="text-muted-foreground text-sm mt-1">Conversas com tutores por pet</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-card rounded-2xl p-5 animate-pulse h-20" />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="bg-card rounded-2xl p-8 text-center shadow-sm">
          <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Nenhuma conversa ainda</p>
          <p className="text-xs text-muted-foreground mt-1">As mensagens aparecerão aqui quando você conversar com tutores.</p>
          <Link to="/admin/pets" className="text-primary font-heading font-bold text-sm hover:underline mt-3 inline-block">
            Ver pets →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((c: any) => (
            <Link
              key={c.pet_id}
              to={`/admin/pets/${c.pet_id}`}
              className="flex items-center gap-3 p-4 rounded-2xl bg-card shadow-sm hover:shadow-md transition-shadow min-h-[44px] touch-manipulation"
            >
              <div className="w-12 h-12 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                {c.pets?.photo_url ? (
                  <img src={c.pets.photo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="flex items-center justify-center h-full text-xl">🐾</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-heading font-bold text-foreground truncate">{c.pets?.name || "Pet"}</p>
                <p className="text-xs text-muted-foreground truncate">{c.content}</p>
              </div>
              <span className="text-[10px] text-muted-foreground flex-shrink-0">
                {new Date(c.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
