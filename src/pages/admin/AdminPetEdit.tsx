import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { petsService } from "@/services/supabaseService";
import PetForm from "@/components/admin/PetForm";

const AdminPetEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pet, setPet] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    petsService.get(id)
      .then(setPet)
      .catch(() => navigate("/admin/pets"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="animate-pulse h-64 bg-card rounded-2xl" />;
  if (!pet) return null;

  return <PetForm initialData={pet} onSave={() => navigate(`/admin/pets/${id}`)} />;
};

export default AdminPetEdit;
