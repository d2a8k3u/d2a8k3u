export interface Theme {
  name: "dark" | "light";
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accentText: string;
  spike: string;
  spikeQuiet: string;
}

export const THEMES: readonly Theme[] = [
  {
    name: "dark",
    background: "#0b0b0d",
    surface: "#141418",
    border: "#2a2a31",
    text: "#f5f1ee",
    muted: "#aaa6a3",
    accentText: "#ff3b3b",
    spike: "#ff0000",
    spikeQuiet: "#3a3a42",
  },
  {
    name: "light",
    background: "#f5f1ee",
    surface: "#fbf9f7",
    border: "#dcd6d1",
    text: "#0b0b0d",
    muted: "#5e5955",
    accentText: "#c40000",
    spike: "#ff0000",
    spikeQuiet: "#cfc8c2",
  },
];
