import { useEffect, useRef } from "react";
import { UserProfile } from "@/context/AuthContext";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load script"));
    document.head.appendChild(s);
  });
}

export default function Map3D({ donors }: { donors: UserProfile[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
    if (!ref.current) return;
    if (!key) return;
    const init = async () => {
      await loadScript(
        `https://maps.googleapis.com/maps/api/js?key=${key}&v=beta&libraries=marker`,
      );
      // @ts-ignore
      const { Map } = await google.maps.importLibrary("maps");
      // @ts-ignore
      const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

      const center = { lat: donors[0]?.lat || 20.5937, lng: donors[0]?.lng || 78.9629 };
      const map = new Map(ref.current!, {
        center,
        zoom: donors.length ? 8 : 4,
        mapId: "DEMO_MAP_ID",
        tilt: 45,
      });

      donors.filter((d) => typeof d.lat === "number" && typeof d.lng === "number").forEach((d) => {
        new AdvancedMarkerElement({
          map,
          position: { lat: d.lat!, lng: d.lng! },
          title: `${d.name} (${d.bloodGroup || "?"})`,
        });
      });
    };
    init();
  }, [donors]);

  const keyMissing = !import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  return (
    <div className="w-full h-[420px] rounded-xl overflow-hidden border">
      {keyMissing ? (
        <div className="flex h-full w-full items-center justify-center text-center p-8 text-sm text-muted-foreground">
          Add VITE_GOOGLE_MAPS_API_KEY to enable the 3D map.
        </div>
      ) : (
        <div ref={ref} className="w-full h-full" />
      )}
    </div>
  );
}
