import fs from "node:fs";
import path from "node:path";
import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";

export type Chapter = {
  slug: string;
  eyebrow: string;
  title: string;
  shortTitle: string;
  description: string;
  start: string;
  end: string | null;
  image?: { src: string; alt: string; caption: string; credit: string; href: string };
};

export const chapters: Chapter[] = [
  {
    slug: "inicio",
    eyebrow: "Edición de consulta",
    title: "Entre ojos de agua y fronteras",
    shortTitle: "Inicio",
    description: "Las tres fundaciones de Monterrey, entendidas como una secuencia de ocupaciones, proyectos y regresos.",
    start: "# Entre ojos de agua y fronteras",
    end: "## Prólogo narrativo",
    image: {
      src: "/images/monterrey-plaza-1846.jpg",
      alt: "Vista litográfica de Monterrey desde una azotea de la plaza principal, con montañas al fondo.",
      caption: "Monterrey visto desde la plaza principal hacia el poniente, octubre de 1846.",
      credit: "D. P. Whiting y Charles Fenderich · Library of Congress · Dominio público",
      href: "https://www.loc.gov/pictures/item/2017657791/"
    }
  },
  {
    slug: "prologo-cronologia",
    eyebrow: "I · Antes de la ciudad",
    title: "Prólogo y cronología",
    shortTitle: "Prólogo y cronología",
    description: "El valle antes de tener ciudad y la secuencia documental que ordena sus intentos de asentamiento.",
    start: "## Prólogo narrativo",
    end: "## Interludio geográfico"
  },
  {
    slug: "geografia-poblamiento",
    eyebrow: "II · Frontera",
    title: "Geografía y poblamiento",
    shortTitle: "Geografía y poblamiento",
    description: "Rutas, corredores, cautiverio y las condiciones materiales de un reino entre dos puertas.",
    start: "## Interludio geográfico",
    end: "## El valle habitado",
    image: {
      src: "/images/valle-monterrey-actual.jpg",
      alt: "Vista contemporánea del valle de Monterrey entre sus montañas.",
      caption: "La ciudad contemporánea permanece contenida por el relieve que orientó rutas y asentamientos.",
      credit: "Daniel Lozano Valdés, 2016 · Wikimedia Commons · CC0",
      href: "https://commons.wikimedia.org/wiki/File:Monterrey,_Mexico_(Unsplash).jpg"
    }
  },
  {
    slug: "valle-habitado",
    eyebrow: "III · Territorio habitado",
    title: "El valle y sus habitantes",
    shortTitle: "El valle habitado",
    description: "Nombres registrados bajo escritura colonial, movilidad indígena y el otro poblamiento de 1591.",
    start: "## El valle habitado",
    end: "## Los tres protagonistas"
  },
  {
    slug: "protagonistas",
    eyebrow: "IV · Tres trayectorias",
    title: "Los tres protagonistas",
    shortTitle: "Los protagonistas",
    description: "Alberto del Canto, Luis de Carvajal y Diego de Montemayor: biografías, proyectos y grados de certeza.",
    start: "## Los tres protagonistas",
    end: "## Interludio: aliados"
  },
  {
    slug: "alianzas-compania",
    eyebrow: "V · Redes",
    title: "Alianzas y compañía colonizadora",
    shortTitle: "Alianzas y compañía",
    description: "Rivalidades, parentescos y hogares que hicieron posible una empresa más amplia que sus tres nombres.",
    start: "## Interludio: aliados",
    end: "## Epílogo"
  },
  {
    slug: "supervivencia",
    eyebrow: "VI · La ciudad frágil",
    title: "Supervivencia y traslado",
    shortTitle: "Supervivencia",
    description: "Hambre, violencia, auxilios y decisiones que impidieron una nueva desaparición de Monterrey.",
    start: "## Epílogo",
    end: "## Coda historiográfica"
  },
  {
    slug: "canon-historiografico",
    eyebrow: "VII · Memoria",
    title: "El canon de las tres fundaciones",
    shortTitle: "Canon historiográfico",
    description: "Cómo la memoria regiomontana pasó de dos comienzos a la fórmula canónica de tres fundaciones.",
    start: "## Coda historiográfica",
    end: "## Posible estructura"
  }
];

const sourcePath = path.join(process.cwd(), "source", "historia-fundaciones-monterrey.md");
const raw = fs.readFileSync(sourcePath, "utf8");
const sourcesStart = raw.indexOf("## Fuentes y notas");
const historyStart = raw.indexOf("## Historial de versiones");
const sourcesMarkdown = raw.slice(sourcesStart, historyStart > sourcesStart ? historyStart : undefined).trim();
const definitions = sourcesMarkdown
  .split(/\r?\n/)
  .filter((line) => /^\[\^\d+\]:/.test(line) || /^\s{4}\S/.test(line) || line.trim() === "")
  .join("\n");

const md = new MarkdownIt({ html: true, linkify: true, typographer: true }).use(footnote);

function stripInternal(markdown: string) {
  return markdown
    .replace(/## Guía de consulta[\s\S]*?(?=## El hilo conductor)/, "")
    .replace(/^- \[Pendientes para una futura etapa\].*$/gm, "")
    .replace(/## Posible estructura de una edición narrativa futura[\s\S]*?(?=## Fuentes y notas)/, "")
    .replace(/## Historial de versiones[\s\S]*$/, "");
}

function sliceChapter(chapter: Chapter) {
  const start = raw.indexOf(chapter.start);
  const end = chapter.end ? raw.indexOf(chapter.end, start + chapter.start.length) : sourcesStart;
  if (start < 0 || end < 0) throw new Error(`No se pudo delimitar ${chapter.slug}`);
  return stripInternal(raw.slice(start, end).trim());
}

function makeNotesCollapsible(html: string) {
  const marker = '<hr class="footnotes-sep">';
  if (!html.includes(marker)) return html;
  return html
    .replace(marker, '<details class="chapter-notes"><summary>Fuentes y notas de este capítulo</summary>')
    .replace(/(<\/section>)\s*$/, "$1</details>");
}

export function renderChapter(chapter: Chapter) {
  const markdown = `${sliceChapter(chapter)}\n\n${definitions}`;
  return makeNotesCollapsible(md.render(markdown));
}

export function renderAllSources() {
  const notes: Array<{ number: string; body: string }> = [];
  let current: { number: string; lines: string[] } | null = null;
  for (const line of sourcesMarkdown.split(/\r?\n/)) {
    const match = line.match(/^\[\^(\d+)\]:\s*(.*)$/);
    if (match) {
      if (current) notes.push({ number: current.number, body: current.lines.join("\n") });
      current = { number: match[1], lines: [match[2]] };
    } else if (current && (/^\s{4}/.test(line) || line.trim() === "")) {
      current.lines.push(line.replace(/^\s{4}/, ""));
    }
  }
  if (current) notes.push({ number: current.number, body: current.lines.join("\n") });
  return `<ol class="source-list">${notes
    .map((note) => `<li id="fuente-${note.number}" value="${note.number}">${md.render(note.body)}</li>`)
    .join("")}</ol>`;
}

export function getChapter(slug: string) {
  return chapters.find((chapter) => chapter.slug === slug);
}
