export interface Service {
  title: string;
  description: string;
  /** Hex colour of the card, connector and the highlighted part of the hub. */
  color: string;
  icon: "chip" | "layers" | "chat" | "code" | "gear" | "phone";
  /** Direction on the hub (x, y; y down) that lights up when the card is active. */
  dir: [number, number];
  /** Card position on the 1000 x 640 desktop board, in % (left, top). */
  pos: [number, number];
  includes: string[];
}

/** Wolfex Group of Companies: areas of business and services (from the profile). */
export const services: Service[] = [
  { title: "Website Development", icon: "code", color: "#f5b942", dir: [-1, -0.7], pos: [3, 3], description: "Modern, responsive websites.", includes: ["Website Development"] },
  { title: "Custom Software", icon: "layers", color: "#ff3b4e", dir: [1, -0.7], pos: [70, 3], description: "Software built around your need.", includes: ["Custom Software Development"] },
  { title: "AI Solutions", icon: "chip", color: "#ff7a1a", dir: [-1, 0.5], pos: [0, 40], description: "Artificial intelligence for real problems.", includes: ["Artificial Intelligence Solutions"] },
  { title: "Mobile Applications", icon: "phone", color: "#e8c15a", dir: [1, 0.5], pos: [73, 40], description: "Apps for phones.", includes: ["Mobile Application Development"] },
  { title: "AI Agents & Automation", icon: "gear", color: "#ff5a50", dir: [0, 1], pos: [36.5, 77], description: "Agents that do repetitive work.", includes: ["AI Agents & Automation"] },
];

/** Further areas of business, listed under the cards. */
export const moreServices = ["Cloud Storage Solutions", "Digital Products", "Technology Services"];
