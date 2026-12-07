// Partner logos shown in the white footer under "Our Partners" (same order as the poster).
// Add files to public/sponsors/ and list them here. Keep logos on a white background.
export type Sponsor = { name: string; logo: string; url?: string };
export const SPONSORS: Sponsor[] = [
  { name: "Wanderlust Tea & Tours", logo: "/sponsors/wanderlust-tea-tours.jpg" },
  { name: "Dibrik Group", logo: "/sponsors/dibrik-group.jpg" },
  { name: "Dwell Events Limited", logo: "/sponsors/dwell-events.jpg" },
];
