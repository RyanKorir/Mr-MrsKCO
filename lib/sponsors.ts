// Sponsor logos shown small in the footer ("Supported by"). Add files to public/sponsors/ and list them here.
// Keep logos the same visual height; the strip hides itself when this list is empty.
export type Sponsor = { name: string; logo: string; url?: string };
export const SPONSORS: Sponsor[] = [
  { name: "Dibrik Group", logo: "/sponsors/dibrik-group.jpg" },
  // { name: "Sponsor name", logo: "/sponsors/sponsor-name.png", url: "https://example.co.ke" },
];
