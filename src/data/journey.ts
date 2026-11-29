export interface Milestone {
  episode: string;
  title: string;
  description: string;
  image?: string;
}

// No dates are listed because none were provided. Everything below comes from the profile text.
export const milestones: Milestone[] = [
  { episode: "School", title: "Matriculation", description: "Al-Azhar Educational Institute, Panr, Swat. 1057 out of 1100 marks." },
  { episode: "College", title: "FSc", description: "Government Degree College Mingora, Swat. 1056 out of 1200 marks." },
  { episode: "University", title: "BS Artificial Intelligence", description: "Hazara University, Mansehra. Currently in the 3rd semester with a 3.7 CGPA." },
  { episode: "Business", title: "Founder / CEO, Wolfex Group Of Companies", description: "A technology and business brand built around innovation, digital transformation and modern technological solutions." },
  { episode: "Projects", title: "Digital projects", description: "Websites, games, educational tools and web applications, each with a live demo." },
];

export interface Station {
  title: string;
  color: string;
  milestones: number[];
  learning?: boolean;
  note?: string;
}
export const stations: Station[] = [
  { title: "Matriculation", color: "#ff3b4e", milestones: [0] },
  { title: "FSc", color: "#ff7a1a", milestones: [1] },
  { title: "BS AI, 3rd Semester", color: "#f5b942", milestones: [2] },
  { title: "Wolfex Group", color: "#e8c15a", milestones: [3] },
  { title: "Projects", color: "#ff5a50", milestones: [4] },
];
