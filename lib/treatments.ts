// Treatment catalog used by the AI preview engine.
// Each item carries a short patient-facing label and an `editPrompt` that is
// passed verbatim to the image-editing model. Prompts are written in the
// "tasteful, conservative, photorealistic" voice that aesthetic clinics
// expect — overdone results scare patients away from booking.

export type TreatmentCategory =
  | "neuromodulator" // Botox / Dysport / Xeomin
  | "filler"
  | "laser"
  | "peel"
  | "aging";

export interface Treatment {
  id: string;
  category: TreatmentCategory;
  label: string;
  area: string;
  blurb: string;
  editPrompt: string;
  intensities?: { id: "subtle" | "natural" | "dramatic"; label: string; modifier: string }[];
}

const standardIntensities: Treatment["intensities"] = [
  { id: "subtle", label: "Subtle", modifier: "very subtle, barely-there refinement, no more than 15% change" },
  { id: "natural", label: "Natural", modifier: "natural-looking refinement, the result a skilled injector would aim for at a single visit" },
  { id: "dramatic", label: "Dramatic", modifier: "fully optimised result, comparable to multiple sessions of treatment" },
];

export const TREATMENTS: Treatment[] = [
  // --- Neuromodulators (Botox / Dysport / Xeomin) ---
  {
    id: "botox-forehead",
    category: "neuromodulator",
    label: "Botox — forehead lines",
    area: "Forehead",
    blurb: "Smooths horizontal forehead lines while keeping natural brow movement.",
    editPrompt:
      "Smooth horizontal forehead lines as if treated with neuromodulator (Botox/Dysport). Preserve natural skin texture, pores and brow position. Do not lift the brows or change the hairline.",
    intensities: standardIntensities,
  },
  {
    id: "botox-glabella",
    category: "neuromodulator",
    label: "Botox — frown lines (11s)",
    area: "Glabella",
    blurb: "Softens the vertical '11' lines between the brows.",
    editPrompt:
      "Soften the vertical glabellar '11' frown lines between the brows. Keep the rest of the face untouched, no change in expression or brow shape.",
    intensities: standardIntensities,
  },
  {
    id: "botox-crowsfeet",
    category: "neuromodulator",
    label: "Botox — crow's feet",
    area: "Lateral canthus",
    blurb: "Reduces fine lines at the corners of the eyes.",
    editPrompt:
      "Reduce crow's feet lines at the outer corners of both eyes. Preserve eye shape, lashes and skin tone exactly. Subtle, photorealistic only.",
    intensities: standardIntensities,
  },
  {
    id: "botox-browlift",
    category: "neuromodulator",
    label: "Botox — chemical brow lift",
    area: "Brow",
    blurb: "Lifts the tail of the brow ~1-2mm for a refreshed look.",
    editPrompt:
      "Apply a subtle chemical brow lift: raise the tail of each brow by 1-2mm only. No change to brow thickness or shape.",
    intensities: standardIntensities,
  },

  // --- Fillers ---
  {
    id: "filler-lips",
    category: "filler",
    label: "Lip filler",
    area: "Lips",
    blurb: "Adds hydration and gentle volume — no duck lip.",
    editPrompt:
      "Add hyaluronic acid lip filler. Increase lip hydration and volume proportionally to the patient's existing anatomy. Preserve the cupid's bow and natural lip border. Avoid any 'duck lip' or overfilled appearance.",
    intensities: standardIntensities,
  },
  {
    id: "filler-cheeks",
    category: "filler",
    label: "Cheek filler",
    area: "Mid-face",
    blurb: "Restores mid-face volume and lifts the lower face.",
    editPrompt:
      "Add cheek/mid-face filler to restore youthful volume on the zygomatic arch. Subtle lift of the nasolabial folds as a secondary effect. Maintain identity and bone structure.",
    intensities: standardIntensities,
  },
  {
    id: "filler-jawline",
    category: "filler",
    label: "Jawline filler",
    area: "Jawline",
    blurb: "Defines and sharpens the jawline border.",
    editPrompt:
      "Add jawline filler along the mandibular border to sharpen and define the jaw. Preserve gender-appropriate proportions; do not masculinise a feminine face or vice versa.",
    intensities: standardIntensities,
  },
  {
    id: "filler-undereye",
    category: "filler",
    label: "Under-eye / tear trough",
    area: "Tear trough",
    blurb: "Smooths hollows and dark shadows under the eyes.",
    editPrompt:
      "Apply tear-trough filler. Smooth the hollow under each eye and reduce the dark shadow. Keep skin texture realistic; avoid any puffy or shiny look.",
    intensities: standardIntensities,
  },
  {
    id: "filler-chin",
    category: "filler",
    label: "Chin filler",
    area: "Chin",
    blurb: "Improves chin projection and balances the profile.",
    editPrompt:
      "Add chin filler to improve forward projection and balance the lower face. Subtle, anatomically correct change only.",
    intensities: standardIntensities,
  },
  {
    id: "filler-nasolabial",
    category: "filler",
    label: "Nasolabial fold filler",
    area: "Nasolabial folds",
    blurb: "Softens the smile lines from nose to mouth.",
    editPrompt:
      "Soften the nasolabial folds from nose to mouth corners using filler. Do not erase entirely — keep a natural smile crease.",
    intensities: standardIntensities,
  },

  // --- Lasers / energy-based ---
  {
    id: "laser-resurfacing",
    category: "laser",
    label: "Fractional laser resurfacing",
    area: "Full face",
    blurb: "Improves texture, fine lines and acne scars over 2-3 sessions.",
    editPrompt:
      "Show the result of fractional laser resurfacing: improved overall skin texture, reduced fine lines, smaller pores and softer acne scarring. Skin should still look like skin — keep pores and natural variation.",
    intensities: standardIntensities,
  },
  {
    id: "laser-ipl",
    category: "laser",
    label: "IPL photofacial",
    area: "Full face",
    blurb: "Reduces redness, sun damage and brown spots.",
    editPrompt:
      "Show the result of an IPL photofacial: reduce diffuse facial redness, sun damage and brown spots. Even out skin tone while keeping natural undertone and freckles partially intact.",
    intensities: standardIntensities,
  },
  {
    id: "laser-vascular",
    category: "laser",
    label: "Vascular laser (broken capillaries)",
    area: "Cheeks / nose",
    blurb: "Clears visible broken capillaries and rosacea redness.",
    editPrompt:
      "Clear visible broken capillaries and telangiectasias on the cheeks and nose. Reduce baseline rosacea redness. Skin texture unchanged.",
    intensities: standardIntensities,
  },
  {
    id: "laser-hair-removal",
    category: "laser",
    label: "Laser hair removal — face",
    area: "Upper lip / chin",
    blurb: "Removes fine facial hair on upper lip and chin.",
    editPrompt:
      "Remove fine facial hair on the upper lip and chin as if after a course of laser hair removal. No change to skin tone or texture.",
    intensities: standardIntensities,
  },

  // --- Chemical peels ---
  {
    id: "peel-light",
    category: "peel",
    label: "Light glycolic peel",
    area: "Full face",
    blurb: "Brightens dull skin with no downtime.",
    editPrompt:
      "Show the result of a light glycolic acid peel: brighter, more even-toned skin with a fresh glow. No redness, no peeling visible.",
    intensities: standardIntensities,
  },
  {
    id: "peel-medium",
    category: "peel",
    label: "Medium TCA peel",
    area: "Full face",
    blurb: "Targets pigmentation, melasma and texture.",
    editPrompt:
      "Show the healed result of a medium-depth TCA peel: significantly reduced pigmentation, melasma and uneven texture. Healed appearance only — no scabbing or redness.",
    intensities: standardIntensities,
  },

  // --- Aging projection ---
  {
    id: "aging-future-untreated",
    category: "aging",
    label: "Future self — no treatment (15 yrs)",
    area: "Full face",
    blurb: "Projection of natural aging without intervention.",
    editPrompt:
      "Age this person realistically by 15 years with NO cosmetic intervention: deeper static lines, mid-face volume loss, jowling, sun damage and natural greying. Keep clear identity.",
  },
  {
    id: "aging-future-treated",
    category: "aging",
    label: "Future self — with maintenance (15 yrs)",
    area: "Full face",
    blurb: "Projection assuming regular Botox + filler + skincare.",
    editPrompt:
      "Age this person by 15 years assuming consistent maintenance: regular neuromodulator, conservative filler, medical-grade skincare and SPF. Subtle aging only — preserved volume, smooth dynamic lines, even skin tone, identity unchanged.",
  },
];

export const CATEGORIES: { id: TreatmentCategory; label: string; emoji: string }[] = [
  { id: "neuromodulator", label: "Botox & wrinkle relaxers", emoji: "✨" },
  { id: "filler", label: "Dermal fillers", emoji: "💧" },
  { id: "laser", label: "Lasers & energy", emoji: "🔆" },
  { id: "peel", label: "Chemical peels", emoji: "🧪" },
  { id: "aging", label: "Future-self projection", emoji: "⏳" },
];

export function getTreatment(id: string): Treatment | undefined {
  return TREATMENTS.find((t) => t.id === id);
}

export function buildEditPrompt(treatmentIds: string[], intensityId: "subtle" | "natural" | "dramatic" = "natural"): string {
  const parts = treatmentIds
    .map(getTreatment)
    .filter((t): t is Treatment => Boolean(t))
    .map((t) => {
      const modifier = t.intensities?.find((i) => i.id === intensityId)?.modifier;
      return modifier ? `${t.editPrompt} (${modifier})` : t.editPrompt;
    });

  return [
    "You are a clinically accurate aesthetic-medicine visualiser.",
    "Edit the provided portrait photograph to show the predicted result of the following treatment(s):",
    ...parts.map((p, i) => `${i + 1}. ${p}`),
    "Constraints: preserve identity, ethnicity, age range and gender. Preserve clothing, background, lighting and camera angle exactly. Output a photorealistic portrait at the same resolution and crop as the input.",
  ].join("\n");
}
