import { Map, MapControls } from "@/components/ui/map";


export function SwissMap() {
  return (
    <Map center={[8.2275, 46.8182]} zoom={6}>
      <MapControls />
    </Map>
  );
}
