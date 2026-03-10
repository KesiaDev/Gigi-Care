/**
 * UpgradeLimitModal – Shown when Silver plan tries to add more than 5 pets
 */
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface UpgradeLimitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function UpgradeLimitModal({ open, onOpenChange }: UpgradeLimitModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading font-bold">
            Limite de pets atingido
          </DialogTitle>
          <DialogDescription>
            O plano Silver permite até 5 pets. Faça upgrade para Gold (R$29,90/mês) ou Black (R$59,90/mês) e tenha pets ilimitados.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Fechar
          </Button>
          <Link to="/admin/plans" onClick={() => onOpenChange(false)}>
            <Button className="rounded-xl font-heading font-bold">
              Ver planos
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
