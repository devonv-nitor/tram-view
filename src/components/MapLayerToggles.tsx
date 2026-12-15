function LayerToggle({
  label,
  pressed,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="map-layer-toggle"
      aria-pressed={pressed}
      onClick={onToggle}
    >
      <span className="map-layer-toggle__dot" aria-hidden="true" />
      {label}
    </button>
  );
}

export function MapLayerToggles({
  heatmapOn,
  overlayOn,
  metroOn,
  onToggleHeatmap,
  onToggleOverlay,
  onToggleMetro,
}: {
  heatmapOn: boolean;
  overlayOn: boolean;
  metroOn: boolean;
  onToggleHeatmap: () => void;
  onToggleOverlay: () => void;
  onToggleMetro: () => void;
}) {
  return (
    <>
      <LayerToggle
        label="Heatmap"
        pressed={heatmapOn}
        onToggle={onToggleHeatmap}
      />
      <LayerToggle
        label="Routes"
        pressed={overlayOn}
        onToggle={onToggleOverlay}
      />
      <LayerToggle label="Metro" pressed={metroOn} onToggle={onToggleMetro} />
    </>
  );
}
