import { useState } from "react";
import MapView from "./map/MapView";
import { MapLayerToggles } from "./components/MapLayerToggles";
import { TramStatusPanel } from "./components/TramStatusPanel";
import { useTramPositions } from "./hooks/useTramPositions";
import { useHashRoute } from "./hooks/useHashRoute";
import {
  readLayerVisibility,
  saveLayerVisibility,
  type MapLayer,
} from "./lib/mapLayerPreferences";
import {
  UnknownRoute,
  VehicleOverview,
} from "./components/vehicle/VehicleOverview";

/**
 * The map page. It owns the live-data clients (one MQTT subscription per
 * transport mode - tram and, since TV-0029, metro - and one metadata query)
 * shared by the map markers and the status panel, and it is
 * mounted only when the route is the map: mounting it while the vehicle
 * overview is shown would open the network-wide position streams next to the
 * overview's vehicle-scoped one, which ADR-0004 forbids.
 * It also owns the layer-visibility state shared by MapLayerToggles and
 * MapView.
 */
function MapPage() {
  const trams = useTramPositions();
  const [layers, setLayers] = useState(() => ({
    heatmap: readLayerVisibility("heatmap"),
    routes: readLayerVisibility("routes"),
    metro: readLayerVisibility("metro"),
  }));
  const { heatmap: heatmapOn, routes: overlayOn, metro: metroOn } = layers;

  function toggleLayer(layer: MapLayer) {
    const visible = !layers[layer];
    setLayers((previous) => ({ ...previous, [layer]: visible }));
    saveLayerVisibility(layer, visible);
  }

  return (
    <main className="app">
      <MapView
        positions={trams.positions}
        heatmapOn={heatmapOn}
        overlayOn={overlayOn}
        metroOn={metroOn}
      />
      <TramStatusPanel
        trams={trams}
        toggles={
          <MapLayerToggles
            heatmapOn={heatmapOn}
            overlayOn={overlayOn}
            metroOn={metroOn}
            onToggleHeatmap={() => toggleLayer("heatmap")}
            onToggleOverlay={() => toggleLayer("routes")}
            onToggleMetro={() => toggleLayer("metro")}
          />
        }
      />
    </main>
  );
}

export default function App() {
  // The route is the URL fragment (ADR-0004); exactly one page is mounted, so
  // exactly one data client is open at a time.
  const route = useHashRoute();
  if (route.view === "vehicle") {
    return (
      <VehicleOverview
        // Keying by identity makes a different vehicle a fresh mount: no
        // stale telemetry from the previous vehicle can survive the switch.
        key={`${route.operatorId}/${route.vehicleNumber}`}
        operatorId={route.operatorId}
        vehicleNumber={route.vehicleNumber}
      />
    );
  }
  if (route.view === "unknown") return <UnknownRoute hash={route.hash} />;
  return <MapPage />;
}
