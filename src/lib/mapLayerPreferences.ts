export type MapLayer = "heatmap" | "routes" | "metro";

export function readLayerVisibility(layer: MapLayer): boolean {
  try {
    return window.localStorage.getItem(`tram-view:layer:${layer}`) !== "off";
  } catch {
    return true;
  }
}

export function saveLayerVisibility(layer: MapLayer, visible: boolean): void {
  try {
    window.localStorage.setItem(
      `tram-view:layer:${layer}`,
      visible ? "on" : "off",
    );
  } catch {
    // The control still works in memory when storage is unavailable or full.
  }
}
