export type Treatment = {
  id: string;
  label: string;
  category: "Fillers" | "Toxins";
  description: string;
  // CSS clip-path applied to an overlay sized to the image
  clipPath: string;
  // Build the CSS filter string from intensity 0..1
  filter: (v: number) => string;
  // Optional transform for the clipped region
  transform?: (v: number) => string;
  // Optional color tint blended on top
  tint?: (v: number) => string;
  blendMode?: React.CSSProperties["mixBlendMode"];
};

// All regions are defined in percentages of the image container,
// assuming a reasonably centered front-facing selfie where the face
// fills roughly the middle 60-70% of the frame.
export const TREATMENTS: Treatment[] = [
  {
    id: "lips",
    label: "Lip Augmentation",
    category: "Fillers",
    description: "Adds volume and definition to the upper and lower lip.",
    clipPath:
      "polygon(38% 72%, 45% 70%, 50% 71%, 55% 70%, 62% 72%, 60% 78%, 55% 81%, 50% 82%, 45% 81%, 40% 78%)",
    filter: (v) => `saturate(${1 + v * 0.9}) contrast(${1 + v * 0.18})`,
    transform: (v) => `scaleY(${1 + v * 0.18})`,
    tint: (v) => `rgba(200, 60, 80, ${v * 0.22})`,
    blendMode: "multiply",
  },
  {
    id: "cheeks-l",
    label: "Cheek Augmentation (L)",
    category: "Fillers",
    description: "Restores mid-face volume along the cheekbone.",
    clipPath:
      "polygon(18% 55%, 32% 52%, 36% 62%, 30% 70%, 20% 68%)",
    filter: (v) => `brightness(${1 + v * 0.14}) contrast(${1 + v * 0.08})`,
    transform: (v) => `scale(${1 + v * 0.05})`,
    tint: (v) => `rgba(255, 180, 150, ${v * 0.18})`,
    blendMode: "soft-light",
  },
  {
    id: "cheeks-r",
    label: "Cheek Augmentation (R)",
    category: "Fillers",
    description: "Restores mid-face volume along the cheekbone.",
    clipPath:
      "polygon(64% 62%, 68% 52%, 82% 55%, 80% 68%, 70% 70%)",
    filter: (v) => `brightness(${1 + v * 0.14}) contrast(${1 + v * 0.08})`,
    transform: (v) => `scale(${1 + v * 0.05})`,
    tint: (v) => `rgba(255, 180, 150, ${v * 0.18})`,
    blendMode: "soft-light",
  },
  {
    id: "undereye-l",
    label: "Under-Eye Filler (L)",
    category: "Fillers",
    description: "Smooths the tear trough and softens dark circles.",
    clipPath: "polygon(30% 46%, 44% 44%, 46% 52%, 32% 53%)",
    filter: (v) => `brightness(${1 + v * 0.28}) blur(${v * 0.6}px)`,
    tint: (v) => `rgba(255, 220, 200, ${v * 0.25})`,
    blendMode: "screen",
  },
  {
    id: "undereye-r",
    label: "Under-Eye Filler (R)",
    category: "Fillers",
    description: "Smooths the tear trough and softens dark circles.",
    clipPath: "polygon(56% 52%, 54% 44%, 68% 46%, 70% 53%)",
    filter: (v) => `brightness(${1 + v * 0.28}) blur(${v * 0.6}px)`,
    tint: (v) => `rgba(255, 220, 200, ${v * 0.25})`,
    blendMode: "screen",
  },
  {
    id: "nasolabial",
    label: "Nasolabial Fold Filler",
    category: "Fillers",
    description: "Softens the fold between nose and mouth corner.",
    clipPath:
      "polygon(40% 62%, 44% 63%, 42% 74%, 38% 76%, 58% 76%, 62% 74%, 60% 63%, 64% 62%, 66% 77%, 58% 80%, 46% 80%, 38% 77%)",
    filter: (v) => `blur(${v * 0.9}px) brightness(${1 + v * 0.06})`,
  },
  {
    id: "marionette",
    label: "Marionette Line Filler",
    category: "Fillers",
    description: "Restores support below the mouth corners.",
    clipPath:
      "polygon(36% 80%, 42% 80%, 44% 90%, 38% 92%, 62% 92%, 56% 90%, 58% 80%, 64% 80%, 66% 93%, 58% 96%, 42% 96%, 34% 93%)",
    filter: (v) => `blur(${v * 1.0}px) brightness(${1 + v * 0.04})`,
  },
  {
    id: "forehead",
    label: "Forehead Toxin",
    category: "Toxins",
    description: "Relaxes horizontal forehead lines.",
    clipPath: "polygon(22% 20%, 78% 20%, 80% 38%, 20% 38%)",
    filter: (v) => `blur(${v * 1.4}px) brightness(${1 + v * 0.03})`,
  },
  {
    id: "brow",
    label: "Brow Lift (Toxin)",
    category: "Toxins",
    description: "Subtle elevation of the brow line.",
    clipPath:
      "polygon(28% 40%, 44% 36%, 46% 42%, 30% 45%, 54% 42%, 56% 36%, 72% 40%, 70% 45%)",
    transform: (v) => `translateY(${-v * 6}px)`,
    filter: (v) => `contrast(${1 + v * 0.1})`,
  },
];
