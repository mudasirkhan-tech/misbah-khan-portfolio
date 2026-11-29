/**
 * The twelve projects from the profile. Only what the profile says is shown: name, category, a description where one was
 * given, and the live demo address. `group` decides the side of the Latest Work scene. `preview` is empty on purpose
 * (no screenshots were available): put an image in public/images/sites/ and set the path to show it.
 * The profile notes that descriptions, contributions and technologies still need to be verified and that some projects
 * were collaborations, so nothing more is claimed here.
 */
export interface ClientSite {
  name: string;
  category: string;
  description?: string;
  url: string;
  group: "wolfex" | "other";
  preview?: string;
}

export const clientSites: ClientSite[] = [
  { group: "wolfex", name: "Wolfex Agent: World of Physics", category: "AI / Educational Technology", url: "https://exquisite-griffin-820249.netlify.app" },
  { group: "wolfex", name: "Global Crisis Response Network", category: "Emergency Response / Social Impact", description: "An emergency response platform concept designed to connect people affected by disasters with volunteers and essential assistance.", url: "https://crisesglobal.netlify.app" },
  { group: "wolfex", name: "Wolfex Documents Studio", category: "Productivity / Document Tools", description: "A document productivity platform focused on PDF and document-related tools.", url: "https://relaxed-tartufo-f92248.netlify.app" },
  { group: "wolfex", name: "Wolfex Shadow Strike", category: "Game Development", description: "An interactive shooting game project.", url: "https://heroic-vacherin-068d20.netlify.app" },
  { group: "wolfex", name: "Wolfex Chess", category: "Game Development", description: "An online chess game developed under the Wolfex brand.", url: "https://wolfexchess.netlify.app" },
  { group: "other", name: "EZ Flo", category: "Web Application", url: "https://eman-zeb.github.io/ez-flo/" },
  { group: "other", name: "XANIX Cosmetics", category: "E-Commerce / Beauty", url: "https://zainab-khtech.github.io/XANIX-cosmetics-/" },
  { group: "other", name: "Bright Future Primary School Management System", category: "Education / Management Software", url: "https://willowy-frangollo-fc2af5.netlify.app" },
  { group: "other", name: "Random Decision Making", category: "Interactive Web Application", url: "https://adeebaaistudio.github.io/RANDOM-DECISION-MAKING/" },
  { group: "other", name: "Math Explorers: Journey to Success", category: "Educational Technology", url: "https://earnest-gnome-d2bb63.netlify.app" },
  { group: "other", name: "CineBloom: Movie Recommendations", category: "Entertainment / Web Application", url: "https://sweet-squirrel-507ee4.netlify.app" },
  { group: "other", name: "Additional Digital Project", category: "Web Development", url: "https://jovial-custard-09b5cd.netlify.app" },
];

export const hostOf = (url: string) => new URL(url).host;
