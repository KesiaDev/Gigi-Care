import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, AlertTriangle } from "lucide-react";
import { petsService } from "@/services/supabaseService";
import { Input } from "@/components/ui/input";

const statusColors: Record<string, string> = {
  "estável": "bg-green-100 text-green-800",
  "monitoramento": "bg-yellow-100 text-yellow-800",
  "atenção": "bg-red-100 text-red-800",
};

const tagColors: Record<string, string> = {
  "alérgico": "bg-orange-100 text-orange-700",
  "idoso": "bg-purple-100 text-purple-700",
  "filhote": "bg-blue-100 text-blue-700",
};

const samplePets = [
  { id: "exemplo-1", name: "Luna", species: "Cachorro", breed: "Golden Retriever", tutor_name: "Maria Silva", status: "estável", tags: ["Castrada", "Vacinada"], photo_url: null, urgent_alert: null },
  { id: "exemplo-2", name: "Milo", species: "Gato", breed: "Siamês", tutor_name: "João Santos", status: "monitoramento", tags: ["alérgico"], photo_url: null, urgent_alert: "Alergia alimentar" },
  { id: "exemplo-3", name: "Pipoca", species: "Cachorro", breed: "SRD", tutor_name: "Ana Costa", status: "estável", tags: ["filhote", "Sociável"], photo_url: null, urgent_alert: null },
];

const AdminPetList = () => {
  const [pets, setPets] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    petsService.list()
      .then((data) => setPets(data.length > 0 ? data : []))
      .catch(() => setPets([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = pets.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.tutor_name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-heading font-bold text-foreground">Pets Cadastrados</h1>
        <Link
          to="/admin/pets/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm hover:scale-105 transition-transform"
        >
          <Plus className="w-4 h-4" />
          Novo Pet
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou tutor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 rounded-xl"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-2xl p-6 animate-pulse h-40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <>
          <p className="text-center text-muted-foreground font-heading text-sm mb-4">Nenhum pet cadastrado ainda. Veja como ficará:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-70">
            {samplePets.map((pet) => (
              <div
                key={pet.id}
                className="bg-card rounded-2xl p-5 shadow-sm border border-dashed border-border"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      {pet.species === "Gato" ? "🐱" : "🐕"}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading font-bold text-foreground truncate">{pet.name}</h3>
                      {pet.urgent_alert && <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{pet.species} • {pet.breed}</p>
                    <p className="text-xs text-muted-foreground">Tutor: {pet.tutor_name}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[pet.status] || "bg-muted text-muted-foreground"}`}>{pet.status}</span>
                      {pet.tags?.map((tag: string) => (
                        <span key={tag} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tagColors[tag] || "bg-muted text-muted-foreground"}`}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-[10px] text-muted-foreground mt-3 italic">⬆️ Exemplos ilustrativos — clique em "Novo Pet" para cadastrar</p>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((pet) => (
            <Link
              key={pet.id}
              to={`/admin/pets/${pet.id}`}
              className="bg-card rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-sage-soft overflow-hidden flex-shrink-0">
                  {pet.photo_url ? (
                    <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-bold text-foreground truncate group-hover:text-primary transition-colors">
                      {pet.name}
                    </h3>
                    {pet.urgent_alert && <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {pet.species} • {pet.breed}
                  </p>
                  <p className="text-xs text-muted-foreground">Tutor: {pet.tutor_name}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[pet.status] || "bg-muted text-muted-foreground"}`}>
                      {pet.status}
                    </span>
                    {pet.tags?.map((tag: string) => (
                      <span key={tag} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tagColors[tag] || "bg-muted text-muted-foreground"}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPetList;
