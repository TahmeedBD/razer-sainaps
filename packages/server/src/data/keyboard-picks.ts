import type { CollectionGroup } from "@sainaps/shared";

export interface KeyboardPickEntry {
  name: string;
  hex: string;
  moodId: string;
  useCase: string;
  bestFor: string;
  story: string;
}

export const KEYBOARD_MOODS: readonly CollectionGroup[] = [
  {
    id: "deep-code",
    title: "Deep Code & Systems",
    description:
      "Crisp phosphor, cobalt, and low-glare terminal hues tuned for long coding, debugging, math, and systems architecture.",
    accentHex: "#00D4FF",
  },
  {
    id: "music-sound",
    title: "Music & Soundcraft",
    description:
      "Analog synth neons, warm vacuum-tube glow, and late-night studio ambiance for producing, mixing, composing, and deep listening.",
    accentHex: "#A855F7",
  },
  {
    id: "gaming",
    title: "Competitive & Immersive Gaming",
    description:
      "High-contrast kinetic neons, iconic Razer greens, and laser-sharp LED hues that cut through dark rooms during competitive and story gaming.",
    accentHex: "#44D62C",
  },
  {
    id: "productivity",
    title: "Productivity & Crisp Focus",
    description:
      "Clean, high-legibility whites, crisp Nordic blues, and refreshing daytime tones for planning, sprints, spreadsheets, and executive clarity.",
    accentHex: "#F8FAFC",
  },
  {
    id: "writing-research",
    title: "Writing, Reading & Research",
    description:
      "Warm desk-lamp tones, gentle sage, and library-inspired hues that keep legends readable without competing with text on screen.",
    accentHex: "#F59E0B",
  },
  {
    id: "design-making",
    title: "Design, Visuals & Making",
    description:
      "Expressive studio pigments engineered for luminous LEDs — inspiring palettes for UI/UX, 3D/CAD, photography, video editing, and art.",
    accentHex: "#FF5E5B",
  },
  {
    id: "late-night",
    title: "Late-Night Flow & Zero-Glare",
    description:
      "Low-blue-light embers, darkroom reds, and nocturnal plums designed to preserve night vision and calm eyes past midnight.",
    accentHex: "#E11D48",
  },
  {
    id: "chill-ambient",
    title: "Chill, Ambient & Unwind",
    description:
      "Dreamy lo-fi pastels, aurora glows, and sunset gradients for movies, decompressing, casual browsing, and effortless desk ambiance.",
    accentHex: "#F472B6",
  },
];

export const KEYBOARD_MOOD_MAP = new Map<string, CollectionGroup>(
  KEYBOARD_MOODS.map((mood) => [mood.id, mood]),
);

export const KEYBOARD_PICKS: readonly KeyboardPickEntry[] = [
  // Deep Code & Systems (13)
  {
    name: "Phosphor Cyan",
    hex: "#00E5FF",
    moodId: "deep-code",
    useCase: "Primary terminal glow",
    bestFor: "Coding, Debugging, CLI",
    story:
      "Drives both the green and blue LED channels near peak output for ultra-sharp keycap legends that stay crisp in dim or lit rooms without feeling harsh.",
  },
  {
    name: "VS Code Azure",
    hex: "#0098FF",
    moodId: "deep-code",
    useCase: "Clean IDE focus",
    bestFor: "Software Engineering, IDEs",
    story:
      "Echoes modern editor accent blues with zero muddy red bleed. Clean, bright, and steady on per-key RGB diffusers for multi-hour coding sessions.",
  },
  {
    name: "Electric Cobalt",
    hex: "#2563EB",
    moodId: "deep-code",
    useCase: "Deep logic flow",
    bestFor: "Architecture, Algorithms",
    story:
      "A saturated, cool-leaning blue diode blend that cuts peripheral distraction while giving shine-through keycaps an unmistakable cobalt glow.",
  },
  {
    name: "CRT Matrix Green",
    hex: "#00E676",
    moodId: "deep-code",
    useCase: "Classic phosphor green",
    bestFor: "Terminal, Scripting, Linux",
    story:
      "A touch of blue tempers raw green into classic P31 phosphor territory—dramatically more legible and refined on mechanical keyboard LEDs than harsh neon.",
  },
  {
    name: "Emerald Syntax",
    hex: "#10B981",
    moodId: "deep-code",
    useCase: "Balanced green clarity",
    bestFor: "Long Coding Sprints, Reviews",
    story:
      "Sits squarely in the eye's peak sensitivity band so legends remain effortless to read even when you dial keyboard brightness down for comfort.",
  },
  {
    name: "Arctic Teal",
    hex: "#00BFA5",
    moodId: "deep-code",
    useCase: "Calm technical precision",
    bestFor: "Data Science, Refactoring",
    story:
      "Clean blue-green balance keeps dark-mode desks feeling cool and uncluttered, making it a staple everyday shade for analytical engineering work.",
  },
  {
    name: "Amber Terminal",
    hex: "#FFB000",
    moodId: "deep-code",
    useCase: "Retro monochrome CRT",
    bestFor: "Night Coding, Reading Logs",
    story:
      "Inspired by vintage amber phosphor terminals. Pure red and green LED mixing creates warm golden clarity with zero harsh blue-channel spike.",
  },
  {
    name: "Indigo Kernel",
    hex: "#4F46E5",
    moodId: "deep-code",
    useCase: "Deep analytical blue-violet",
    bestFor: "Systems Design, Math",
    story:
      "A deep blue-violet diode mix that sits quietly in the lower edge of your vision, ideal when wrestling with dense proofs, kernels, or memory layouts.",
  },
  {
    name: "Glacier Blue",
    hex: "#38BDF8",
    moodId: "deep-code",
    useCase: "Crisp legend legibility",
    bestFor: "Daytime Coding, Docs",
    story:
      "Adds subtle red warmth to cyan-blue to emulate icy skylight on LEDs—crisp enough to pierce sunlit offices while staying calm after dusk.",
  },
  {
    name: "Signal Mint",
    hex: "#2DD4BF",
    moodId: "deep-code",
    useCase: "Fresh syntax highlight",
    bestFor: "Frontend, Prototyping",
    story:
      "An airy seafoam LED tone that pairs naturally with dark aluminum cases and keeps creative problem-solving feeling light and responsive.",
  },
  {
    name: "Laser Periwinkle",
    hex: "#6366F1",
    moodId: "deep-code",
    useCase: "Modern dev-tool violet",
    bestFor: "Full-Stack, AI Workflows",
    story:
      "A clean balance of blue clarity and subtle violet energy that renders smoothly across Razer Chroma optical switches without turning washed out.",
  },
  {
    name: "Cyber Slate Blue",
    hex: "#3B82F6",
    moodId: "deep-code",
    useCase: "Steady daytime blue",
    bestFor: "Code Reviews, Pair Programming",
    story:
      "Balanced RGB output keeps this blue vivid without overpowering dual-monitor brightness, delivering dependable contrast all afternoon.",
  },
  {
    name: "Cryo Ice",
    hex: "#7DD3FC",
    moodId: "deep-code",
    useCase: "Bright cool backlight",
    bestFor: "Bright Rooms, Typing Speed",
    story:
      "Near-white sky blue yields maximum practical brightness on RGB boards while staying noticeably gentler and cooler than raw full-power white.",
  },

  // Music & Soundcraft (13)
  {
    name: "Tube Amp Amber",
    hex: "#FF9100",
    moodId: "music-sound",
    useCase: "Warm analog preamp",
    bestFor: "Guitar, Analog Gear, Mastering",
    story:
      "Channels the glow of heated vacuum tubes and analog console meters. Rich red-orange LED balance makes any studio desk feel tactile and alive.",
  },
  {
    name: "Modular Synth Violet",
    hex: "#9333EA",
    moodId: "music-sound",
    useCase: "Eurorack patch glow",
    bestFor: "Sound Design, Synthesis",
    story:
      "Deep purple LEDs evoke dimly lit synth racks and glowing patch bays—saturated enough to inspire atmosphere without washing out waveform displays.",
  },
  {
    name: "Studio Magenta",
    hex: "#E11D8F",
    moodId: "music-sound",
    useCase: "Hardware sampler pop",
    bestFor: "Beatmaking, Drum Machines",
    story:
      "Punchy red-dominated magenta mirrors backlit pads on modern grooveboxes and samplers, bringing instant groove energy to late-night beat sessions.",
  },
  {
    name: "VU Meter Green",
    hex: "#22C55E",
    moodId: "music-sound",
    useCase: "Nominal level glow",
    bestFor: "Mixing, DAW Arrangement",
    story:
      "The reassuring green of healthy headroom on a channel strip. Even, comfortable luminance makes long mixing and arrangement sessions effortless.",
  },
  {
    name: "VU Peak Orange",
    hex: "#F97316",
    moodId: "music-sound",
    useCase: "Warm headroom cue",
    bestFor: "Tracking, Live Sessions",
    story:
      "Bright enough to feel kinetic like an analog peak meter yet warm enough to keep your eyes relaxed when focusing on vocal takes or live routing.",
  },
  {
    name: "Midnight Stage Purple",
    hex: "#7E22CE",
    moodId: "music-sound",
    useCase: "Concert booth mood",
    bestFor: "Late-Night Listening, Composing",
    story:
      "Moody ultraviolet wash reminiscent of stage backlighting behind a mixing desk—deep, atmospheric, and non-distracting in dark acoustic rooms.",
  },
  {
    name: "Neon Synthwave Pink",
    hex: "#FF2E97",
    moodId: "music-sound",
    useCase: "80s Juno-106 vibe",
    bestFor: "Synthwave, Electronic Music",
    story:
      "High-output red with crisp blue accent gives pure outrun radiance on translucent switch housings, built for analog arpeggios and synth leads.",
  },
  {
    name: "Roland Red",
    hex: "#F43F5E",
    moodId: "music-sound",
    useCase: "TR-808 step-sequencer",
    bestFor: "Rhythm Programming, Groove",
    story:
      "Slightly softened crimson-coral recalls classic drum-machine step LEDs, delivering rhythmic warmth without the severity of pure emergency red.",
  },
  {
    name: "Electric Chorus",
    hex: "#06B6D4",
    moodId: "music-sound",
    useCase: "Shimmering stereo cyan",
    bestFor: "Ambient, Reverb & FX",
    story:
      "Cool, luminous cyan evokes spatial delay pedals and lush chorus modulation—ideal when sculpting wide ambient textures and stereo soundscapes.",
  },
  {
    name: "Vinyl Gold",
    hex: "#EAB308",
    moodId: "music-sound",
    useCase: "Warm hi-fi brass",
    bestFor: "Acoustic, Jazz, Listening",
    story:
      "Brass-toned yellow-gold mimics warm turntable lamps and vintage receivers. Gentle on RGB diodes when balanced with a soft mid-level brightness.",
  },
  {
    name: "Sub-Bass Indigo",
    hex: "#4338CA",
    moodId: "music-sound",
    useCase: "Deep low-end focus",
    bestFor: "Bass Design, Techno, Lo-Fi",
    story:
      "Weighty, restrained indigo keeps your studio nearly dark so sound takes center stage while subtle key legends remain easy to spot on cue.",
  },
  {
    name: "Fader Orchid",
    hex: "#C026D3",
    moodId: "music-sound",
    useCase: "Console LED purple",
    bestFor: "DJ Prep, Live Performance",
    story:
      "Electric magenta-violet cuts cleanly through dim club-like lighting, keeping hotkeys and cue triggers unmistakably legible under your fingers.",
  },
  {
    name: "Warm Jazz Tungsten",
    hex: "#FFAB40",
    moodId: "music-sound",
    useCase: "Intimate club lamp",
    bestFor: "Songwriting, Piano, Acoustics",
    story:
      "A mellow amber-gold modeled after dimmed stage sconces—warm, unhurried, and deeply inviting during songwriting and late-night chord explorations.",
  },

  // Competitive & Immersive Gaming (13)
  {
    name: "Razer Chroma Green",
    hex: "#44D62C",
    moodId: "gaming",
    useCase: "Signature Razer LED",
    bestFor: "Esports, FPS, Classic Razer",
    story:
      "The iconic Razer brand green tuned specifically for hardware LEDs—punchier and cleaner than raw #00FF00, with razor-sharp legibility in dark setups.",
  },
  {
    name: "Hyper Toxic Lime",
    hex: "#76FF03",
    moodId: "gaming",
    useCase: "Maximum dark-room pop",
    bestFor: "Competitive FPS, Reaction",
    story:
      "Because human vision detects yellow-green most strongly, this electric lime delivers unbeatable key-legend snap during high-speed matches.",
  },
  {
    name: "Laser Crimson",
    hex: "#FF1744",
    moodId: "gaming",
    useCase: "Aggressive combat red",
    bestFor: "Shooters, Boss Fights, Action",
    story:
      "Full-channel red with a whisper of blue gives a modern laser sheen that looks far richer on diffused keycaps than flat basic red.",
  },
  {
    name: "Arcade Cyan",
    hex: "#00FFFF",
    moodId: "gaming",
    useCase: "Pure RGB diode cyan",
    bestFor: "Sci-Fi, Cyberpunk, Racing",
    story:
      "Drives green and blue LEDs at 100% for dazzling cabinet-era radiance—unrivaled clarity for sci-fi cockpits, racing rigs, and arcade action.",
  },
  {
    name: "Plasma Magenta",
    hex: "#FF00FF",
    moodId: "gaming",
    useCase: "Full-channel neon",
    bestFor: "Arcade, Rhythm Games",
    story:
      "Raw red and blue at peak intensity create an unmistakable electric glow that excels in energetic rhythm games and vibrant dark-room builds.",
  },
  {
    name: "Overdrive Orange",
    hex: "#FF5500",
    moodId: "gaming",
    useCase: "High-adrenaline glow",
    bestFor: "Racing, Battle Royale",
    story:
      "Scorching red-orange evokes turbo gauges and dashboard telemetry—bold, energetic, and fast to catch out of the corner of your eye.",
  },
  {
    name: "Ultraviolet Pulse",
    hex: "#7C3AED",
    moodId: "gaming",
    useCase: "Rich RPG arcane glow",
    bestFor: "RPGs, Fantasy, Open World",
    story:
      "Saturated violet LEDs cast an atmospheric arcane halo around your desk mat, setting a rich mood for sprawling fantasy and narrative adventures.",
  },
  {
    name: "Tactical Signal Yellow",
    hex: "#FFD600",
    moodId: "gaming",
    useCase: "High-visibility legends",
    bestFor: "Strategy, RTS, Simulators",
    story:
      "High-luminance golden yellow keeps complex hotkey grids crisp and unmistakable when juggling unit commands, macros, or flight controls.",
  },
  {
    name: "Cyberpunk Electric Pink",
    hex: "#FF2A6D",
    moodId: "gaming",
    useCase: "Night City neon",
    bestFor: "Cyberpunk, Action RPGs",
    story:
      "The signature neo-tokyo hot pink—a fiery red-heavy magenta that feels luminous on dark anodized aluminum frames during nocturnal playthroughs.",
  },
  {
    name: "Boss-Fight Scarlet",
    hex: "#DC2626",
    moodId: "gaming",
    useCase: "Intense blood-red LED",
    bestFor: "Soulslikes, Horror, Stealth",
    story:
      "Deep, focused crimson dials up tension while sparing dark-adapted eyes during moody horror levels, stealth runs, and punishing boss encounters.",
  },
  {
    name: "Shield Blue",
    hex: "#00B0FF",
    moodId: "gaming",
    useCase: "Sci-fi HUD blue",
    bestFor: "Space Sims, Co-op, MOBAs",
    story:
      "Clean holographic azure mirrors tactical energy shields and starship consoles, offering crisp visual separation across bright and dark rooms.",
  },
  {
    name: "Nitro Acid Yellow",
    hex: "#CCFF00",
    moodId: "gaming",
    useCase: "Volt-bright key visibility",
    bestFor: "Fast-Paced Arena, Racing",
    story:
      "High-voltage chartreuse maximizes perceived LED brightness per watt, giving instant visual anchoring on WASD and movement clusters.",
  },
  {
    name: "Arcane Violet",
    hex: "#A855F7",
    moodId: "gaming",
    useCase: "Mystic boss-room aura",
    bestFor: "MMOs, Roguelikes, Story",
    story:
      "Brighter than deep indigo yet calmer than raw magenta, this luminous violet brings cinematic depth to modern story-driven gaming sessions.",
  },

  // Productivity & Crisp Focus (12)
  {
    name: "Daylight Crisp White",
    hex: "#F8FAFC",
    moodId: "productivity",
    useCase: "Clean studio daylight",
    bestFor: "Daytime Work, Spreadsheets",
    story:
      "A whisper of cool blue counteracts the slightly warm tint common on RGB white LEDs, giving clean, modern clarity for daylight workflows.",
  },
  {
    name: "Warm Desk White",
    hex: "#FFF1DC",
    moodId: "productivity",
    useCase: "Balanced neutral white",
    bestFor: "All-Day Productivity, Email",
    story:
      "Softens peak blue output into a welcoming neutral-warm white—minimalist like an architectural desk lamp, comfortable from morning through sunset.",
  },
  {
    name: "Nordic Ice White",
    hex: "#E0F2FE",
    moodId: "productivity",
    useCase: "Cool crisp clarity",
    bestFor: "Morning Sprints, Planning",
    story:
      "Ultra-light icy blue delivers the sharpness of pure white lighting with a cleaner, calmer optical feel across matte PBT keycaps.",
  },
  {
    name: "Champagne Ivory",
    hex: "#FDE68A",
    moodId: "productivity",
    useCase: "Soft sunlit warmth",
    bestFor: "Organization, Finance",
    story:
      "A refined pale gold glow that reads as classy sunlit ivory at lower intensity—ideal for calm, distraction-free administrative work.",
  },
  {
    name: "Clear Sky Blue",
    hex: "#60A5FA",
    moodId: "productivity",
    useCase: "Alert daytime focus",
    bestFor: "Project Management, Admin",
    story:
      "Open, optimistic mid-blue mimics clear midday sky light, promoting steady alertness without the intensity of saturated gaming blues.",
  },
  {
    name: "Fresh Mint Leaf",
    hex: "#34D399",
    moodId: "productivity",
    useCase: "Calm, energized flow",
    bestFor: "Study Blocks, Deep Work",
    story:
      "Combines soothing botanical green with crisp blue lift—refreshing for long Pomodoro cycles and steady, sustainable concentration.",
  },
  {
    name: "Cerulean Focus",
    hex: "#0284C7",
    moodId: "productivity",
    useCase: "Steady professional blue",
    bestFor: "Analysis, Strategy, Meetings",
    story:
      "Composed, high-contrast cerulean keeps your desk looking sharp on video calls while maintaining clear legend visibility in bright offices.",
  },
  {
    name: "Crisp Seafoam",
    hex: "#5EEAD4",
    moodId: "productivity",
    useCase: "Clean mental reset",
    bestFor: "Inbox Zero, Triage",
    story:
      "Bright, airy aqua clears visual fatigue between heavy tasks and pairs gracefully with neutral silver, white, or black desk setups.",
  },
  {
    name: "Morning Lemon",
    hex: "#FACC15",
    moodId: "productivity",
    useCase: "Upbeat wake-up energy",
    bestFor: "Early Mornings, Brainstorming",
    story:
      "Warm, lively yellow adds a shot of daylight optimism during early kickoffs and planning sessions without turning harsh like pure primary yellow.",
  },
  {
    name: "Soft Periwinkle",
    hex: "#93C5FD",
    moodId: "productivity",
    useCase: "Gentle non-glare blue",
    bestFor: "Long Office Sessions",
    story:
      "Pastel-tinted blue diffuses softly across RGB light guides so your keyboard stays bright and readable with almost zero harsh glare.",
  },
  {
    name: "Platinum Silver",
    hex: "#CBD5E1",
    moodId: "productivity",
    useCase: "Understated monochrome",
    bestFor: "Minimalist Desk, Focus",
    story:
      "Scaling RGB evenly down to cool silver gives ultra-clean monochrome backlighting—ideal when you want zero color noise in your peripheral view.",
  },
  {
    name: "Eucalyptus Green",
    hex: "#4ADE80",
    moodId: "productivity",
    useCase: "Balanced fresh green",
    bestFor: "Habit Tracking, Study",
    story:
      "An approachable, leafy green with excellent LED efficiency—bright, calm, and effortless to stare past for an entire workday.",
  },

  // Writing, Reading & Research (12)
  {
    name: "Tungsten Desk Lamp",
    hex: "#FFCC80",
    moodId: "writing-research",
    useCase: "Classic warm incandescent",
    bestFor: "Writing, Essays, Editing",
    story:
      "Replicates the soothing warmth of a 2700K brass library lamp. Keeps keys softly illuminated so words on your monitor hold full attention.",
  },
  {
    name: "Candlelight Parchment",
    hex: "#FFE0B2",
    moodId: "writing-research",
    useCase: "Soft bookish warmth",
    bestFor: "Reading, Note-Taking",
    story:
      "Creamy peach-amber LED glow feels reminiscent of warm paper pages, ideal for distraction-free reading, annotating, and late-afternoon drafting.",
  },
  {
    name: "Honey Amber",
    hex: "#F59E0B",
    moodId: "writing-research",
    useCase: "Rich golden focus",
    bestFor: "Research, Long-Form Writing",
    story:
      "Deep, golden yellow-orange eliminates stark blue contrast and brings a steady, contemplative library warmth to long research sessions.",
  },
  {
    name: "Library Sage",
    hex: "#86EFAC",
    moodId: "writing-research",
    useCase: "Restful botanical green",
    bestFor: "Studying, Academic Papers",
    story:
      "Inspired by classic green banker's lamps softened for LEDs—easy on tired eyes when parsing dense citations, textbooks, and notes.",
  },
  {
    name: "Old Book Gold",
    hex: "#D97706",
    moodId: "writing-research",
    useCase: "Deep archival warmth",
    bestFor: "History, Philosophy, Journaling",
    story:
      "Restrained ochre-amber emits a rich, subdued luminance that pairs naturally with quiet evenings, reflective journaling, and deep reading.",
  },
  {
    name: "Warm Apricot",
    hex: "#FDBA74",
    moodId: "writing-research",
    useCase: "Gentle peach backlight",
    bestFor: "Creative Writing, Drafting",
    story:
      "A mellow apricot tint keeps RGB keys bright enough to anchor touch-typing while lending a relaxed, unhurried glow to narrative drafting.",
  },
  {
    name: "Matcha Calm",
    hex: "#A3E635",
    moodId: "writing-research",
    useCase: "Quiet botanical focus",
    bestFor: "Studying, Flashcards, Reading",
    story:
      "Organic yellow-green brightness stays super legible at low wattage—calm, crisp, and restorative during steady memorization and study sprints.",
  },
  {
    name: "Soft Ochre",
    hex: "#FBBF24",
    moodId: "writing-research",
    useCase: "Warm editorial glow",
    bestFor: "Proofreading, Research",
    story:
      "Balanced warm gold highlights key legends cleanly against dark frames without competing with crisp black-on-white or sepia reading screens.",
  },
  {
    name: "Tea House Jade",
    hex: "#14B8A6",
    moodId: "writing-research",
    useCase: "Tranquil study teal",
    bestFor: "Synthesis, Knowledge Work",
    story:
      "Cool-neutral teal balances calmness and focus—ideal when connecting disparate ideas across dozens of open research tabs and notes.",
  },
  {
    name: "Warm Linen",
    hex: "#FEF3C7",
    moodId: "writing-research",
    useCase: "Paper-soft off-white",
    bestFor: "Daytime Reading, Markdown",
    story:
      "A whisper of golden warmth tames raw white LED harshness into something closer to uncoated rag paper for clean daytime writing.",
  },
  {
    name: "Autumn Marigold",
    hex: "#FB923C",
    moodId: "writing-research",
    useCase: "Cozy afternoon light",
    bestFor: "Journaling, Literature",
    story:
      "Gentle tangerine-gold feels like low slant sunlight on a wooden desk, inviting steady reflection and unforced creative prose.",
  },
  {
    name: "Forest Moss",
    hex: "#16A34A",
    moodId: "writing-research",
    useCase: "Grounded natural green",
    bestFor: "Deep Study, Quiet Focus",
    story:
      "A deep, grounded botanical green that keeps LEDs calm and composed—classic, restful, and reliable for marathon study afternoons.",
  },

  // Design, Visuals & Making (13)
  {
    name: "Klein Ultramarine",
    hex: "#002FA7",
    moodId: "design-making",
    useCase: "Iconic gallery cobalt",
    bestFor: "Art Direction, Branding",
    story:
      "Echoes Yves Klein's famous ultramarine pigment on pure blue diodes—deep, gallery-grade intensity that looks sculptural on dark aluminum chassis.",
  },
  {
    name: "Bauhaus Vermilion",
    hex: "#FF3B30",
    moodId: "design-making",
    useCase: "Bold modernist red-orange",
    bestFor: "Graphic Design, Posters",
    story:
      "An energetic Swiss-modernist red with a hint of orange warmth that pops boldly on shine-through legends during high-energy creative work.",
  },
  {
    name: "Risograph Coral",
    hex: "#FF6B6B",
    moodId: "design-making",
    useCase: "Playful printmaker pink-red",
    bestFor: "Illustration, UI Design",
    story:
      "Captures the fluorescent soy-ink charm of Risograph printmaking—expressive, friendly, and effortlessly luminous across per-key RGB LEDs.",
  },
  {
    name: "Tangerine Studio",
    hex: "#FF7A00",
    moodId: "design-making",
    useCase: "High-energy creative spark",
    bestFor: "Brainstorming, Motion Design",
    story:
      "Vivid studio orange brings kinetic optimism to storyboarding, animation timelines, and rapid ideation without veering into harsh red.",
  },
  {
    name: "Acid Chartreuse",
    hex: "#B5FF00",
    moodId: "design-making",
    useCase: "Avant-garde highlighter",
    bestFor: "Experimental Art, 3D",
    story:
      "Unapologetically modern graphic neon that turns your keyboard into an industrial design statement—razor-sharp in both dim and bright studios.",
  },
  {
    name: "Electric Orchid",
    hex: "#E879F9",
    moodId: "design-making",
    useCase: "Vibrant digital lilac",
    bestFor: "Visual Effects, Concept Art",
    story:
      "A playful pastel-meets-neon orchid that lights up translucent keycaps beautifully while fueling imaginative digital art and VFX sessions.",
  },
  {
    name: "Tiffany Turquoise",
    hex: "#0ABAB5",
    moodId: "design-making",
    useCase: "Refined jewel cyan-green",
    bestFor: "Product Design, Industrial",
    story:
      "Sophisticated blue-green balance delivers jewel-box elegance on RGB diffusers, tailored for precision industrial and hardware design.",
  },
  {
    name: "Marigold Pigment",
    hex: "#FFBE0B",
    moodId: "design-making",
    useCase: "Radiant studio yellow",
    bestFor: "Storyboarding, Ideation",
    story:
      "Warm, luminous marigold carries genuine pigment richness on LEDs—far more tasteful and expressive than flat digital primary yellow.",
  },
  {
    name: "Fuchsia Ink",
    hex: "#EC4899",
    moodId: "design-making",
    useCase: "Saturated print magenta",
    bestFor: "Typography, Packaging",
    story:
      "Crisp process-magenta energy inspired by print proofs and CMYK press checks—vibrant, bold, and richly distinct from pure RGB #FF00FF.",
  },
  {
    name: "Cobalt Cerulean",
    hex: "#0EA5E9",
    moodId: "design-making",
    useCase: "Clean CAD & blueprint blue",
    bestFor: "3D Modeling, CAD, Architecture",
    story:
      "Recalls precision architectural blueprints and drafting films—bright, crisp, and reassuringly neutral for CAD, Blender, and spatial modeling.",
  },
  {
    name: "Persimmon Flame",
    hex: "#EA580C",
    moodId: "design-making",
    useCase: "Sculptural warm orange",
    bestFor: "Video Editing, Color Grading",
    story:
      "Rich burnt persimmon stays grounded next to reference monitors while providing clear warm tactile backlighting during long timeline cuts.",
  },
  {
    name: "Viridian Studio",
    hex: "#059669",
    moodId: "design-making",
    useCase: "Deep painterly emerald",
    bestFor: "Photography, Retouching",
    story:
      "Draws from classical viridian oil pigment—composed, saturated, and subdued enough not to distract when evaluating color accuracy on screen.",
  },
  {
    name: "Royal Amethyst",
    hex: "#8B5CF6",
    moodId: "design-making",
    useCase: "Expressive creative violet",
    bestFor: "Creative Coding, Generative Art",
    story:
      "Luminous balanced violet bridges analytical clarity and artistic flair—a natural companion for shaders, p5.js sketches, and generative visuals.",
  },

  // Late-Night Flow & Zero-Glare (12)
  {
    name: "Darkroom Ruby",
    hex: "#CC0022",
    moodId: "late-night",
    useCase: "Zero blue light, pure red",
    bestFor: "2 AM Sessions, Astronomy",
    story:
      "Virtually eliminates short-wavelength blue emission so your rods stay dark-adapted—perfect for pitch-black rooms, astronomy, and 2 AM flow.",
  },
  {
    name: "Ember Coal",
    hex: "#D9381E",
    moodId: "late-night",
    useCase: "Warm fireplace red-orange",
    bestFor: "Late-Night Work, Zero Glare",
    story:
      "A smoldering red-orange LED mix that softens darkroom ruby with a hint of cozy warmth while keeping blue light near zero.",
  },
  {
    name: "Campfire Orange",
    hex: "#FF6D00",
    moodId: "late-night",
    useCase: "Cozy hearth glow",
    bestFor: "Midnight Coding, Reading",
    story:
      "Pure red and green blending delivers classic campfire warmth without any blue channel—remarkably cozy and readable well past midnight.",
  },
  {
    name: "Bourbon Amber",
    hex: "#C2410C",
    moodId: "late-night",
    useCase: "Deep low-luminance warm",
    bestFor: "After-Hours Flow, Podcasts",
    story:
      "Naturally subdued luminance lets you run your keyboard softly at night with rich amber tone and virtually zero screen-area glare.",
  },
  {
    name: "Crimson Velvet",
    hex: "#9F1239",
    moodId: "late-night",
    useCase: "Subtle dark-red key glow",
    bestFor: "Pitch-Black Room, Night Owl",
    story:
      "Deep, plush berry-crimson barely illuminates surrounding keycaps, creating a quiet cocoon of gentle nocturnal contrast.",
  },
  {
    name: "Copper Flame",
    hex: "#E65100",
    moodId: "late-night",
    useCase: "Rich burnt-orange LED",
    bestFor: "Late-Night Writing, Linux",
    story:
      "Zero-blue burnt copper reads unmistakably clearly on matte black keycaps while keeping melatonin-disrupting blue light off your desk.",
  },
  {
    name: "Blood Orange",
    hex: "#FF3D00",
    moodId: "late-night",
    useCase: "Vivid zero-blue warmth",
    bestFor: "Night Gaming, Terminal",
    story:
      "Saturated scarlet-orange gives punchy legend readability in complete darkness without sacrificing late-night visual comfort.",
  },
  {
    name: "Midnight Plum",
    hex: "#6B21A8",
    moodId: "late-night",
    useCase: "Deep nocturnal purple",
    bestFor: "Late-Night Music, Relaxed Work",
    story:
      "Low-glare royal plum emits an understated nocturnal halo—calm, refined, and atmospheric when every other light in the room is off.",
  },
  {
    name: "Candle Wax",
    hex: "#FF9800",
    moodId: "late-night",
    useCase: "2200K warm night glow",
    bestFor: "Wind-Down Browsing, Notes",
    story:
      "Mirrors candlelight color temperature for an effortlessly calm evening wind-down while keeping every legend crystal clear to spot.",
  },
  {
    name: "Deep Wine",
    hex: "#881337",
    moodId: "late-night",
    useCase: "Whisper-quiet dark rose",
    bestFor: "Dark Cinema, Dim Desk",
    story:
      "Rich burgundy-wine intensity sits quietly beneath an OLED monitor, giving just enough tactile reference without brightening the room.",
  },
  {
    name: "Abyssal Navy",
    hex: "#1D4ED8",
    moodId: "late-night",
    useCase: "Rich low-glare deep blue",
    bestFor: "Quiet Late Coding, Ambient",
    story:
      "A deep, cool alternative to red nights—dense ultramarine stays subdued and restful when you still crave a crisp midnight blue aesthetic.",
  },
  {
    name: "Nocturne Crimson",
    hex: "#B91C1C",
    moodId: "late-night",
    useCase: "Calm night-vision red",
    bestFor: "Pre-Sleep Work, Eye Comfort",
    story:
      "Clean, dark-tuned red engineered for relaxed late-night focus, gentle enough on tired eyes to comfortably keep on until shutdown.",
  },

  // Chill, Ambient & Unwind (12)
  {
    name: "Lo-Fi Lavender",
    hex: "#C4B5FD",
    moodId: "chill-ambient",
    useCase: "Soft dreamy violet",
    bestFor: "Lo-Fi Beats, Chilling",
    story:
      "Pastel violet floats gently across RGB diffusers, pairing naturally with warm room lamps, headphones, and rainy-night playlists.",
  },
  {
    name: "Sakura Blush",
    hex: "#F9A8D4",
    moodId: "chill-ambient",
    useCase: "Gentle cherry-blossom pink",
    bestFor: "Relaxing, Cozy Setup",
    story:
      "Soft cherry-blossom pink emits a serene, airy glow that transforms stark mechanical hardware into a cozy, inviting desk centerpiece.",
  },
  {
    name: "Sunset Peach",
    hex: "#FDA4AF",
    moodId: "chill-ambient",
    useCase: "Warm golden-hour rose",
    bestFor: "Evening Unwind, Chatting",
    story:
      "A delicate rose-peach reminiscent of lingering dusk sky—gentle, optimistic, and effortless for unwinding after intense focus blocks.",
  },
  {
    name: "Aurora Aqua",
    hex: "#67E8F9",
    moodId: "chill-ambient",
    useCase: "Ethereal northern-lights cyan",
    bestFor: "Ambient Desk, Stargazing",
    story:
      "Softened glacial cyan glows like diffused aurora light across your desk mat, tranquil and luminous without feeling overly clinical.",
  },
  {
    name: "Dreamy Lilac",
    hex: "#D8B4FE",
    moodId: "chill-ambient",
    useCase: "Airy pastel purple",
    bestFor: "Casual Browsing, Movies",
    story:
      "Light, balanced RGB channels produce a velvety lilac wash that stays pleasant and calm during movies, streams, and slow browsing.",
  },
  {
    name: "Cotton Candy Pink",
    hex: "#F472B6",
    moodId: "chill-ambient",
    useCase: "Playful neon-pastel rose",
    bestFor: "Streaming, Social, Chill",
    story:
      "Cheerful warm-pink radiance adds playful personality to cozy setups without the harsh punch of full-channel neon magenta.",
  },
  {
    name: "Coral Sunset",
    hex: "#FB7185",
    moodId: "chill-ambient",
    useCase: "Warm dusk pink-coral",
    bestFor: "Sundown Ambience, Music",
    story:
      "Captures the golden-rose edge of a clear sunset horizon—expressive, soothing, and wonderfully balanced at mid-level brightness.",
  },
  {
    name: "Ocean Twilight",
    hex: "#22D3EE",
    moodId: "chill-ambient",
    useCase: "Calm luminous lagoon",
    bestFor: "Ambient Lighting, Meditation",
    story:
      "Smooth cyan-turquoise evokes shallow tropical twilight water, bringing peaceful ambient energy to quiet resets and decompression.",
  },
  {
    name: "Honeydew Mist",
    hex: "#A7F3D0",
    moodId: "chill-ambient",
    useCase: "Ultra-soft mint breeze",
    bestFor: "Sunday Mornings, Slow Work",
    story:
      "Barely-there pastel mint makes backlit keyboards feel breezy and unhurried—a gentle visual exhale for slow mornings and easy reading.",
  },
  {
    name: "Moonlight Blue",
    hex: "#A5B4FC",
    moodId: "chill-ambient",
    useCase: "Serene periwinkle glow",
    bestFor: "Movies, Late Chill",
    story:
      "Cool silver-indigo mimics crisp moonlight drifting across a desk—quiet, dreamy, and easy to leave softly glowing in the background.",
  },
  {
    name: "Warm Peony",
    hex: "#F0ABFC",
    moodId: "chill-ambient",
    useCase: "Soft magenta-lavender",
    bestFor: "Cozy Gaming, Aesthetic Desk",
    story:
      "A delicate blend of warm pink and cool lavender delivers effortless ambient polish for cozy games, playlists, and evening wind-downs.",
  },
  {
    name: "Golden Hour Glow",
    hex: "#FCD34D",
    moodId: "chill-ambient",
    useCase: "Mellow late-afternoon sun",
    bestFor: "Decompressing, Cozy Evenings",
    story:
      "Warm honey-gold light recreates the last quiet hour before sunset, wrapping your desk in soft, golden comfort at the end of a full day.",
  },
];
