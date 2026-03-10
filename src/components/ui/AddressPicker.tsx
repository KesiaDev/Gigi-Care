/**
 * AddressPicker – Endereço via mapa + "Usar minha localização"
 * Usa Nominatim (OpenStreetMap) – gratuito.
 * Salva endereço + lat/lng para exibir destino no mapa do passeio.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2, Locate } from "lucide-react";
import { searchAddress, reverseGeocode } from "@/utils/geocoding";
import { getCurrentPosition } from "@/utils/geolocation";

export interface AddressValue {
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}

interface AddressPickerProps {
  value: AddressValue;
  onChange: (v: AddressValue) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function AddressPicker({
  value,
  onChange,
  placeholder = "Digite o endereço ou use sua localização",
  disabled = false,
  className = "",
}: AddressPickerProps) {
  const [suggestions, setSuggestions] = useState<AddressValue[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingLocate, setLoadingLocate] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleSelect = useCallback(
    (item: AddressValue) => {
      onChange(item);
      setSuggestions([]);
      setShowSuggestions(false);
    },
    [onChange]
  );

  const handleSearch = useCallback(
    (q: string) => {
      onChange({ ...value, address: q });
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (q.trim().length < 3) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      setLoadingSearch(true);
      debounceRef.current = setTimeout(() => {
        searchAddress(q)
          .then((results) => {
            setSuggestions(results);
            setShowSuggestions(results.length > 0);
          })
          .catch(() => setSuggestions([]))
          .finally(() => setLoadingSearch(false));
      }, 400);
    },
    [value, onChange]
  );

  const handleUseMyLocation = useCallback(() => {
    setLoadingLocate(true);
    getCurrentPosition()
      .then((pos) => reverseGeocode(pos.latitude, pos.longitude))
      .then((result) => {
        handleSelect(result);
      })
      .catch((err) => {
        if (typeof window !== "undefined") {
          alert(err?.message || "Não foi possível obter sua localização. Ative o GPS e tente novamente.");
        }
      })
      .finally(() => setLoadingLocate(false));
  }, [handleSelect]);

  useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={value.address}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder={placeholder}
            disabled={disabled}
            className="pl-10 rounded-xl pr-10"
          />
          {loadingSearch && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleUseMyLocation}
          disabled={disabled || loadingLocate}
          className="rounded-xl shrink-0"
          title="Usar minha localização"
        >
          {loadingLocate ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Locate className="w-4 h-4" />
          )}
        </Button>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-card shadow-soft overflow-hidden">
          {suggestions.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                className="w-full text-left px-4 py-3 text-sm hover:bg-muted transition-colors truncate"
                onClick={() => handleSelect(s)}
              >
                {s.address}
              </button>
            </li>
          ))}
        </ul>
      )}

      {value.latitude != null && value.longitude != null && value.address && (
        <p className="text-xs text-muted-foreground mt-1.5">
          📍 Coordenadas salvas – o mapa do passeio mostrará este endereço
        </p>
      )}
    </div>
  );
}
