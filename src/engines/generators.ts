import {
  GeneratedResult,
  GeneratedSection,
  ToolId,
} from '../types/creator';
import {
  analyzeTopic,
  capitalize,
  createRng,
  hashSeed,
  pick,
  shuffle,
} from './textUtils';

function sectionsToPlainText(title: string, summary: string, sections: GeneratedSection[]): string {
  const lines: string[] = [title, summary, '='.repeat(Math.min(64, Math.max(24, title.length))), ''];
  for (const sec of sections) {
    lines.push(sec.heading);
    if (sec.subtitle) lines.push(sec.subtitle);
    if (sec.body) lines.push(sec.body);
    if (sec.listItems && sec.listItems.length > 0) {
      sec.listItems.forEach((item, idx) => {
        const tagText = item.tag ? ` [${item.tag}]` : '';
        lines.push(`${idx + 1}. ${item.title}${tagText}`);
        if (item.detail) lines.push(`   ${item.detail}`);
      });
    }
    if (sec.swatches && sec.swatches.length > 0) {
      lines.push(`Palette: ${sec.swatches.map((s) => `${s.name} (${s.hex})`).join(' · ')}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

// ---------------------------------------------------------------------------
// 1. YOUTUBE SCRIPT GENERATOR
// ---------------------------------------------------------------------------

interface ScriptLocalePack {
  hookLabel: string;
  introLabel: string;
  sceneWord: string;
  outroLabel: string;
  visualCue: string;
  hostCue: string;
  hooks: ((topic: string, kw: string) => string)[];
  intros: ((topic: string, style: string) => string)[];
  sceneTemplates: {
    title: (kw: string, i: number) => string;
    visual: (topic: string, kw: string) => string;
    spoken: (topic: string, kw: string, style: string) => string;
  }[];
  outros: ((topic: string) => string)[];
}

const SCRIPT_LOCALES: Record<string, ScriptLocalePack> = {
  English: {
    hookLabel: 'Cold Open Hook (0:00 – 0:25)',
    introLabel: 'Context & Stakes Introduction',
    sceneWord: 'Scene',
    outroLabel: 'Conclusion & Call to Action',
    visualCue: 'VISUAL',
    hostCue: 'HOST',
    hooks: [
      (t, kw) =>
        `Most people approach ${t.toLowerCase()} completely backwards—and it quietly costs them months of progress. Watch what happens when we flip the rules around ${kw} in the next few minutes.`,
      (t) =>
        `Stop scrolling for five seconds. Everything you were told about ${t.toLowerCase()} misses one critical detail—and once you see it, you cannot unsee it.`,
      (t, kw) =>
        `What if ${t.toLowerCase()} did not require more effort at all, just a smarter sequence? Today we break down the exact ${kw} framework nobody talks about openly.`,
    ],
    intros: [
      (t, style) =>
        `Welcome back to the channel. Using a ${style.toLowerCase()} lens, we are unpacking ${t} step by step—from the hidden friction points to the repeatable system you can apply today.`,
      (t) =>
        `Before we jump into the mechanics of ${t}, here is the core promise: by the end of this video, you will have a clear, tested playbook instead of vague theory.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `The Hidden Bottleneck Behind ${kw}`,
        visual: (t) => `Tight A-roll cut to crisp B-roll highlighting common mistakes with ${t}. Subtle zoom-in on key phrase.`,
        spoken: (t, kw) =>
          `Let us start with why most attempts at ${t.toLowerCase()} stall early. People obsess over surface tricks while ignoring the foundation of ${kw}. Here is the first shift you need to make.`,
      },
      {
        title: (kw) => `The Core ${kw} Framework`,
        visual: () => `Split-screen diagram comparing old messy workflow vs. streamlined 3-step blueprint.`,
        spoken: (t, kw, style) =>
          `In a ${style.toLowerCase()} approach, clarity beats complexity. Break ${t.toLowerCase()} into three repeatable checkpoints: setup, execution, and fast feedback on ${kw}.`,
      },
      {
        title: () => `Real-World Proof & Pattern Interrupt`,
        visual: (t) => `Change camera angle 15 degrees. Show annotated side-by-side timeline demonstrating ${t}.`,
        spoken: (t) =>
          `Now look at how this plays out in practice. When you apply this sequence to ${t.toLowerCase()}, the noise drops immediately and momentum compounds week after week.`,
      },
      {
        title: (kw) => `Avoid These 2 Costly ${kw} Traps`,
        visual: () => `High-contrast graphic overlay listing Mistake #1 and Mistake #2 with clean sound design.`,
        spoken: (t, kw) =>
          `Before moving to the final step, watch out for two traps. First, over-engineering ${kw} before testing it. Second, quitting right before ${t.toLowerCase()} hits its compounding curve.`,
      },
      {
        title: () => `Your 48-Hour Action Blueprint`,
        visual: () => `Clean checklist animation on screen with upbeat ambient pulse under narration.`,
        spoken: (t) =>
          `Here is your concrete challenge for the next 48 hours: pick one small piece of ${t.toLowerCase()}, test this structure once, and track the difference in output.`,
      },
      {
        title: (kw) => `Scaling ${kw} Long-Term`,
        visual: () => `Slow orbital studio shot fading into summary cards.`,
        spoken: (t, kw) =>
          `Once the baseline works, scale ${kw} without adding hours to your week. Consistency turns ${t.toLowerCase()} from an occasional win into a reliable habit.`,
      },
    ],
    outros: [
      (t) =>
        `That wraps up our complete breakdown of ${t}. If one insight clicked for you today, hit subscribe, drop your biggest takeaway in the comments, and watch the next video on screen to go deeper.`,
      (t) =>
        `You now have the full roadmap for ${t.toLowerCase()}. Save this video for your next session, share it with a creator friend who needs it, and I will see you in the next episode.`,
    ],
  },
  Spanish: {
    hookLabel: 'Gancho Inicial (0:00 – 0:25)',
    introLabel: 'Introducción y Contexto',
    sceneWord: 'Escena',
    outroLabel: 'Conclusión y Llamado a la Acción',
    visualCue: 'VISUAL',
    hostCue: 'LOCUCIÓN',
    hooks: [
      (t, kw) =>
        `La mayoría comete el mismo error al empezar con ${t.toLowerCase()}. En los próximos minutos vas a descubrir el método exacto de ${kw} que cambia por completo los resultados.`,
      (t) =>
        `No pases este video todavía. Lo que casi nadie explica sobre ${t.toLowerCase()} es justo el detalle que desbloquea resultados reales.`,
    ],
    intros: [
      (t, style) =>
        `Bienvenidos de nuevo al canal. Hoy analizamos ${t} con un enfoque de ${style.toLowerCase()}, paso a paso y sin relleno.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `El error invisible en ${kw}`,
        visual: (t) => `Plano medio con texto dinámico resaltando los puntos clave de ${t}.`,
        spoken: (t, kw) =>
          `El problema principal con ${t.toLowerCase()} no es la falta de tiempo, sino empezar sin una base clara en ${kw}.`,
      },
      {
        title: (kw) => `La estructura práctica de ${kw}`,
        visual: () => `Gráfico limpio dividido en tres pasos numerados.`,
        spoken: (t) =>
          `Aplica esta regla de tres pasos para ${t.toLowerCase()}: simplifica el inicio, mide el avance y ajusta rápido.`,
      },
      {
        title: () => `Ejemplo real y aplicación`,
        visual: () => `Cambio de ángulo de cámara + recursos visuales de apoyo.`,
        spoken: (t, kw) =>
          `Cuando llevas este sistema de ${kw} a la práctica diaria, ${t.toLowerCase()} deja de ser complicado y empieza a dar frutos constantes.`,
      },
      {
        title: () => `Tu reto de 48 horas`,
        visual: () => `Lista interactiva en pantalla con música de fondo sutil.`,
        spoken: (t) =>
          `Hoy mismo dedica veinte minutos a probar esta técnica con ${t.toLowerCase()} y cuéntanos cómo te fue.`,
      },
    ],
    outros: [
      (t) =>
        `Ahí lo tienes: la guía completa sobre ${t}. Suscríbete si te aportó valor, deja tu pregunta en comentarios y nos vemos en el próximo video.`,
    ],
  },
  Hindi: {
    hookLabel: 'Opening Hook (0:00 – 0:25)',
    introLabel: 'Introduction & Context',
    sceneWord: 'Scene',
    outroLabel: 'Conclusion & Call to Action',
    visualCue: 'VISUAL',
    hostCue: 'HOST (Hinglish)',
    hooks: [
      (t, kw) =>
        `90% log ${t.toLowerCase()} ko galat tarike se start karte hain—aur isi wajah se results nahi aate. Aaj hum ${kw} ka wo exact blueprint dekhenge jo actually kaam karta hai.`,
      (t) =>
        `Ek second ruko! Agar aap ${t.toLowerCase()} ko next level par le jaana chahte ho, to ye ek hidden step miss mat karna.`,
    ],
    intros: [
      (t, style) =>
        `Swagat hai aapka ek naye video mein. Aaj hum ${style.toLowerCase()} style mein ${t} ko step-by-step decode karenge—seedha point par aate hain.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `${kw} ki Sabse Badi Galti`,
        visual: (t) => `Clean A-roll shot with bold Hinglish kinetic captions explaining ${t}.`,
        spoken: (t, kw) =>
          `Sabse pehle samajhte hain ki ${t.toLowerCase()} mein log atakte kahan hain. Bina ${kw} ke basic structure ke, mehnat double lagti hai aur output half milta hai.`,
      },
      {
        title: () => `3-Step Practical Formula`,
        visual: () => `Animated 3-pillar flowchart on dark screen.`,
        spoken: (t) =>
          `Ab dekho iska simple solution: Step 1 clear goal set karo, Step 2 ${t.toLowerCase()} ko chhote blocks mein todo, aur Step 3 daily track karo.`,
      },
      {
        title: (kw) => `Real Example & ${kw} Proof`,
        visual: () => `Side-by-side comparison screen showing Before vs. After.`,
        spoken: (t) =>
          `Jab aap ye pattern ${t.toLowerCase()} par apply karte ho, pehle hi week mein difference clearly dikhne lagta hai.`,
      },
      {
        title: () => `Aaj ka Action Plan`,
        visual: () => `Checklist overlay with upbeat background track.`,
        spoken: (t) =>
          `Video khatam hote hi sirf 15 minute nikaal kar ${t.toLowerCase()} ka pehla step execute karo—perfection ka wait mat karo.`,
      },
    ],
    outros: [
      (t) =>
        `To doston, ye tha ${t} ka complete roadmap. Video pasand aaya ho to like aur subscribe zaroor karna, aur comment mein batana aapka agla topic kya hona chahiye!`,
    ],
  },
  French: {
    hookLabel: 'Accroche Initiale (0:00 – 0:25)',
    introLabel: 'Introduction et Enjeux',
    sceneWord: 'Scène',
    outroLabel: 'Conclusion et Appel à l’Action',
    visualCue: 'VISUEL',
    hostCue: 'NARRATEUR',
    hooks: [
      (t, kw) =>
        `La plupart des créateurs abordent ${t.toLowerCase()} à l’envers. Voici la méthode précise autour de ${kw} qui transforme vos résultats dès cette semaine.`,
    ],
    intros: [
      (t, style) =>
        `Bienvenue sur la chaîne. Avec une approche ${style.toLowerCase()}, décortiquons ${t} de manière claire et concrète.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `Le vrai blocage de ${kw}`,
        visual: (t) => `Plan serré face caméra avec incrustations typographiques sur ${t}.`,
        spoken: (t, kw) =>
          `Avant d’accélérer, il faut corriger la base de ${kw}. Sans cette clarté, ${t.toLowerCase()} reste une perte d’énergie.`,
      },
      {
        title: () => `La méthode en 3 étapes`,
        visual: () => `Schéma minimaliste animé à l’écran.`,
        spoken: (t) =>
          `Appliquez ce rythme simple à ${t.toLowerCase()} : préparer l’essentiel, exécuter sans distraction, puis analyser le retour.`,
      },
      {
        title: () => `Passage à l’action`,
        visual: () => `Liste récapitulative dynamique.`,
        spoken: (t) =>
          `Testez cette structure dès aujourd’hui sur un premier projet lié à ${t.toLowerCase()} et observez la différence.`,
      },
    ],
    outros: [
      (t) =>
        `Vous avez maintenant toutes les clés pour maîtriser ${t}. Abonnez-vous pour ne rien manquer et partagez votre avis en commentaire.`,
    ],
  },
  Portuguese: {
    hookLabel: 'Gancho Inicial (0:00 – 0:25)',
    introLabel: 'Introdução e Contexto',
    sceneWord: 'Cena',
    outroLabel: 'Conclusão e Chamada para Ação',
    visualCue: 'VISUAL',
    hostCue: 'APRESENTADOR',
    hooks: [
      (t, kw) =>
        `Quase todo mundo erra no mesmo ponto ao lidar com ${t.toLowerCase()}. Nos próximos minutos, você vai dominar o método de ${kw} que realmente funciona.`,
    ],
    intros: [
      (t, style) =>
        `Bem-vindo de volta! Hoje vamos explorar ${t} no estilo ${style.toLowerCase()}, direto ao ponto e com passos aplicáveis.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `O gargalo oculto em ${kw}`,
        visual: (t) => `Corte dinâmico com texto na tela destacando ${t}.`,
        spoken: (t, kw) =>
          `O segredo de ${t.toLowerCase()} não está em trabalhar mais horas, mas em alinhar os fundamentos de ${kw}.`,
      },
      {
        title: () => `O passo a passo prático`,
        visual: () => `Diagrama limpo com três etapas numeradas.`,
        spoken: (t) =>
          `Divida ${t.toLowerCase()} em três blocos curtos, valide rápido e ajuste com base no feedback real.`,
      },
      {
        title: () => `Desafio de 48 horas`,
        visual: () => `Checklist animado na tela.`,
        spoken: (t) =>
          `Coloque isso em prática hoje mesmo em ${t.toLowerCase()} e compare os resultados no final da semana.`,
      },
    ],
    outros: [
      (t) =>
        `Esse foi o guia completo sobre ${t}. Se ajudou você, inscreva-se no canal, deixe seu comentário e confira o próximo vídeo!`,
    ],
  },
  German: {
    hookLabel: 'Einstiegs-Hook (0:00 – 0:25)',
    introLabel: 'Einführung & Überblick',
    sceneWord: 'Szene',
    outroLabel: 'Fazit & Call-to-Action',
    visualCue: 'BILD',
    hostCue: 'SPRECHER',
    hooks: [
      (t, kw) =>
        `Die meisten gehen ${t} völlig falsch an—und verlieren dadurch wertvolle Zeit. Hier ist die klare ${kw}-Struktur, die sofort einen Unterschied macht.`,
    ],
    intros: [
      (t, style) =>
        `Willkommen zurück auf dem Kanal. Heute schauen wir uns ${t} im Stil "${style}" Schritt für Schritt an.`,
    ],
    sceneTemplates: [
      {
        title: (kw) => `Der häufigste Fehler bei ${kw}`,
        visual: (t) => `Ruhige Studio-Einstellung mit prägnanten Texteinblendungen zu ${t}.`,
        spoken: (t, kw) =>
          `Bevor wir ins Detail gehen: Ohne saubere Basis bei ${kw} bleibt ${t} unnötig kompliziert.`,
      },
      {
        title: () => `Das 3-Schritte-System`,
        visual: () => `Übersichtliche Grafik mit drei klaren Meilensteinen.`,
        spoken: (t) =>
          `Strukturiere ${t} in Vorbereitung, fokussierte Umsetzung und kurzes Feedback—so entsteht Verlässlichkeit.`,
      },
      {
        title: () => `Konkreter Start heute`,
        visual: () => `Checkliste auf dunklem Hintergrund.`,
        spoken: (t) =>
          `Setze noch heute einen kleinen Baustein von ${t} um und halte das Ergebnis schriftlich fest.`,
      },
    ],
    outros: [
      (t) =>
        `Das war unser kompletter Leitfaden zu ${t}. Abonniere den Kanal für weitere praxisnahe Videos und schreib deine Fragen in die Kommentare.`,
    ],
  },
};

export function generateYouTubeScript(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const topicRaw = String(inputs.topic || '').trim();
  const duration = String(inputs.duration || '8-12 min');
  const language = String(inputs.language || 'English');
  const style = String(inputs.style || 'Fast-Paced Storytelling');

  const analysis = analyzeTopic(topicRaw);
  const seed = hashSeed(`${topicRaw}|${duration}|${language}|${style}`, seedSalt);
  const rng = createRng(seed);

  const locale = SCRIPT_LOCALES[language] || SCRIPT_LOCALES.English;
  const targetScenes =
    duration === '60s Short'
      ? 3
      : duration === '3-5 min'
        ? 4
        : duration === '8-12 min'
          ? 5
          : 6;

  const hook = pick(locale.hooks, rng)(analysis.clean, analysis.primaryKeyword);
  const intro = pick(locale.intros, rng)(analysis.titleCase, style);
  const outro = pick(locale.outros, rng)(analysis.titleCase);

  const pool = shuffle(locale.sceneTemplates, rng);
  const selectedScenes = Array.from({ length: targetScenes }, (_, i) => pool[i % pool.length]);

  const sections: GeneratedSection[] = [
    {
      heading: locale.hookLabel,
      subtitle: `${duration} · ${language} · ${style}`,
      body: `[${locale.visualCue}: Immediate cold-open motion shot related to ${analysis.clean}. Bold 3-word text pop.]\n\n[${locale.hostCue}]: "${hook}"`,
    },
    {
      heading: locale.introLabel,
      body: `[${locale.visualCue}: Clean studio framing + subtle lower-third title card.]\n\n[${locale.hostCue}]: "${intro}"`,
    },
    ...selectedScenes.map((scene, index) => ({
      heading: `${locale.sceneWord} ${index + 1}: ${scene.title(analysis.primaryKeyword, index + 1)}`,
      body: `[${locale.visualCue}]: ${scene.visual(analysis.clean, analysis.primaryKeyword)}\n\n[${locale.hostCue}]: "${scene.spoken(analysis.clean, analysis.primaryKeyword, style)}"`,
    })),
    {
      heading: locale.outroLabel,
      body: `[${locale.visualCue}: End-screen card with next recommended video + clean fade.]\n\n[${locale.hostCue}]: "${outro}"`,
    },
  ];

  const title = `Script: ${analysis.titleCase}`;
  const summary = `${duration} · ${language} · ${style} · ${targetScenes} Scenes`;

  return {
    toolId: 'youtube-script',
    toolName: 'YouTube Script Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 2. STORY GENERATOR (Horror, Superhero, Romantic, Mystery, Fantasy, Thriller)
// ---------------------------------------------------------------------------

interface GenreBlueprint {
  defaultNames: string[];
  allyNames: string[];
  antagonistNames: string[];
  settings: string[];
  titlePatterns: ((kw: string, kw2: string) => string)[];
  atmosphere: string[];
  conflicts: string[];
  dialogues: {
    opening: (hero: string, ally: string, premise: string) => string;
    midpoint: (hero: string, rival: string, kw: string) => string;
    climax: (hero: string, ally: string, premise: string) => string;
  };
}

const STORY_GENRES: Record<string, GenreBlueprint> = {
  Horror: {
    defaultNames: ['Clara Mercer', 'Jonah Graves', 'Nora Vale', 'Simon Blackwood'],
    allyNames: ['Dr. Aris Thorne', 'Maya Lin', 'Father Rowan', 'Officer Vance'],
    antagonistNames: ['The Hollow Signal', 'The Pale Archivist', 'The Unseen Choir'],
    settings: ['rain-slicked underground platform', 'abandoned coastal observatory', 'flickering basement archive'],
    titlePatterns: [
      (k1, k2) => `The ${k1} Beneath ${k2} Street`,
      (k1) => `Echoes of the ${k1}`,
      (k1) => `Never Answer at ${k1} Hour`,
      (k1, k2) => `Where ${k1} Meets ${k2}`,
    ],
    atmosphere: ['damp concrete and cold ozone', 'the rhythmic hum of dying fluorescent tubes', 'whispering static behind locked oak doors'],
    conflicts: ['reality bends whenever nobody is looking directly at the source', 'the recording reveals voices that belong to people still standing in the room'],
    dialogues: {
      opening: (h, a, p) =>
        `"Did you hear that?" ${a} whispered, lowering the flashlight. "It started right after ${p.toLowerCase()}." ${h} checked the locked door. "Stay behind me. Whatever is down here already knows our names."`,
      midpoint: (h, r, kw) =>
        `Static hissed across the speakers before a calm voice answered: "You kept looking for ${kw.toLowerCase()}, ${h}. Now ${r} has found you instead."`,
      climax: (h, a, p) =>
        `"Cut the main breaker!" ${h} shouted over the rising hum. ${a} slammed the switch down as ${p.toLowerCase()} finally fell silent—except for a single footprint left in the dust.`,
    },
  },
  Superhero: {
    defaultNames: ['Liam Sterling', 'Kira Voss', 'Devon Reyes', 'Zara Sterling'],
    allyNames: ['Tessa Park', 'Director Solis', 'Oracle-9', 'Captain Calder'],
    antagonistNames: ['Obsidian Vector', 'Malakor Prime', 'The Iron Syndicate'],
    settings: ['neon-lit skyline bridge', 'orbital defense platform', 'subterranean kinetic lab'],
    titlePatterns: [
      (k1) => `Rise of the ${k1} Sentinel`,
      (k1, k2) => `${k1}: Guardian of ${k2}`,
      (k1) => `The ${k1} Protocol`,
    ],
    atmosphere: ['crackling cobalt energy across midnight rooftops', 'high-altitude wind roaring above glass towers', 'magnetic shockwaves rippling through steel'],
    conflicts: ['the power surged unpredictably whenever innocent lives hung in the balance', 'the city grid had thirty seconds before complete collapse'],
    dialogues: {
      opening: (h, a, p) =>
        `"Your vitals are spiking," ${a} warned over the comms. "Ever since ${p.toLowerCase()}, your suit is channeling twice the city’s voltage." ${h} stepped onto the ledge. "Good. We’re going to need every spark."`,
      midpoint: (h, r, kw) =>
        `${r} hovered above the skyline, armor gleaming. "You still believe ${kw.toLowerCase()} can save them, ${h}? Power belongs to those who take it."`,
      climax: (h, a, p) =>
        `"Hold the bridge steady!" ${h} called back to ${a}, channeling the surge from ${p.toLowerCase()} into a single blinding arc that shattered the syndicate’s weapon.`,
    },
  },
  Romantic: {
    defaultNames: ['Claire Moreau', 'Julian Bennett', 'Sofia Lindqvist', 'Ethan Rivera'],
    allyNames: ['Camille', 'Theo', 'Grandmother Mae', 'Lucas'],
    antagonistNames: ['Distance and Unspoken Timing', 'The Last Midnight Train', 'An Old Unsent Letter'],
    settings: ['amber-lit corner bookshop in autumn rain', 'rooftop conservatory overlooking city lights', 'quiet coastal ferry deck at dusk'],
    titlePatterns: [
      (k1) => `Before the ${k1} Fades`,
      (k1, k2) => `Letters from ${k1} & ${k2}`,
      (k1) => `A Season of ${k1}`,
    ],
    atmosphere: ['warm espresso steam against rain-streaked glass', 'soft vinyl records spinning in a quiet room', 'golden evening light across cobblestone streets'],
    conflicts: ['both were waiting for the other to admit that coincidence had stopped being accidental', 'only forty-eight hours remained before the departure flight'],
    dialogues: {
      opening: (h, a, p) =>
        `"You never stay in one city for long," ${a} teased gently, glancing toward ${p.toLowerCase()}. ${h} smiled, folding the boarding pass. "Maybe I just hadn’t found a reason to unpack yet."`,
      midpoint: (h, _r, kw) =>
        `"Stop pretending ${kw.toLowerCase()} doesn’t matter to you," ${h} said softly, meeting their eyes across the quiet table. "I came back tonight because I was tired of almosts."`,
      climax: (h, a, p) =>
        `As rain cleared outside, ${a} reached out and caught ${h}’s hand. "Forget tomorrow’s schedule—let’s begin right here with ${p.toLowerCase()}."`,
    },
  },
  Mystery: {
    defaultNames: ['Detective Iris Cole', 'Arthur Pendelton', 'Nadia Kouri', 'Soren Lind'],
    allyNames: ['Inspector Hayes', 'Archivist Bell', 'Forensics Tech Sam'],
    antagonistNames: ['The Clockwork Broker', 'Patron Seven', 'The Missing Heir'],
    settings: ['mist-covered harbor warehouse', 'velvet-draped estate library', 'silent municipal vault'],
    titlePatterns: [
      (k1) => `The ${k1} Cipher`,
      (k1, k2) => `Case File: ${k1} of ${k2}`,
      (k1) => `Seven Clues to ${k1}`,
    ],
    atmosphere: ['cigarette smoke and yellowing ledger pages', 'the sharp tick of a stopped mantelpiece clock', 'footprints ending abruptly on wet marble'],
    conflicts: ['every witness gave the exact same alibi down to the second—which proved it was rehearsed', 'the key opened a room that didn’t exist on any blueprint'],
    dialogues: {
      opening: (h, a, p) =>
        `"Look closely at the timestamp," ${h} said, tapping the evidence bag beside ${p.toLowerCase()}. ${a} frowned. "That’s impossible. The room was sealed from the inside."`,
      midpoint: (h, r, kw) =>
        `${r} leaned back calmly. "You’re clever, ${h}, chasing ${kw.toLowerCase()}. Too bad you’re reading the ledger upside down."`,
      climax: (h, a, p) =>
        `"Case closed," ${h} announced as ${a} unlocked the false panel. Hidden beneath ${p.toLowerCase()} lay the final signed confession.`,
    },
  },
  Fantasy: {
    defaultNames: ['Lyra Dawnstar', 'Kaelen Thorn', 'Seraphina Ash', 'Rowan Silverwind'],
    allyNames: ['Master Eldrin', 'Bramble the Cartographer', 'Lady Isolde'],
    antagonistNames: ['The Ash Sovereign', 'Malakor of the Rift', 'The Hollow Warden'],
    settings: ['crystalline citadel suspended over mist', 'ancient starlit willow forest', 'sun-forged desert library'],
    titlePatterns: [
      (k1) => `Crown of the ${k1}`,
      (k1, k2) => `Chronicles of ${k1} and ${k2}`,
      (k1) => `The Last ${k1} Weaver`,
    ],
    atmosphere: ['silver runes floating above mossy stone', 'embers drifting through twilight pines', 'distant bells echoing across sky-bridges'],
    conflicts: ['an ancient oath bound the magic of the realm to a fading ember', 'crossing the mist meant awakening a guardian asleep for three centuries'],
    dialogues: {
      opening: (h, a, p) =>
        `"The old maps never lied," ${a} murmured, watching sparks rise from ${p.toLowerCase()}. ${h} gripped the silver compass. "Then we cross the border before moonrise."`,
      midpoint: (h, r, kw) =>
        `${r} raised a hand wrapped in shadow-fire. "You carry ${kw.toLowerCase()} without understanding its price, ${h}."`,
      climax: (h, a, p) =>
        `"Speak the true name now!" ${a} cried. ${h} spoke the forgotten syllable, and the power of ${p.toLowerCase()} restored the shattered sky.`,
    },
  },
  Thriller: {
    defaultNames: ['Agent Nina Cruz', 'Cole Donovan', 'Hannah Sato', 'Victor Mercer'],
    allyNames: ['Analyst Priya', 'Director Grant', 'Marcus Reid'],
    antagonistNames: ['Ghost Protocol Nine', 'Director Vane', 'The Cipher Syndicate'],
    settings: ['encrypted server bunker beneath Zurich', 'high-speed night train through alpine tunnels', 'blackout-hit financial district'],
    titlePatterns: [
      (k1) => `Zero Hour: ${k1}`,
      (k1, k2) => `The ${k1} Extraction`,
      (k1) => `Redline ${k1}`,
    ],
    atmosphere: ['rapid footsteps in steel corridors', 'countdown timers glowing against matte glass', 'helicopters sweeping searchlights across rooftops'],
    conflicts: ['the mole was inside the encrypted channel listening to every word', 'ninety seconds remained before the global transfer locked permanently'],
    dialogues: {
      opening: (h, a, p) =>
        `"We’ve been burned," ${a} snapped, sliding the encrypted drive across the desk. "Right after ${p.toLowerCase()}, every safe house went dark." ${h} racked the slide. "Then we move off-grid."`,
      midpoint: (h, r, kw) =>
        `A distorted voice broke into ${h}’s earpiece: "Drop the ${kw.toLowerCase()} file at Pier 4, ${h}, or ${r} pulls the trigger on the grid."`,
      climax: (h, a, p) =>
        `"Upload complete—jump!" ${a} yelled as alarms blared. ${h} leaped onto the service rail, clutching the proof behind ${p.toLowerCase()}.`,
    },
  },
};

export function generateStory(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const premise = String(inputs.premise || '').trim();
  const genre = String(inputs.genre || 'Horror');
  const customHero = String(inputs.protagonist || '').trim();
  const chapterCount = Math.min(4, Math.max(2, Number(inputs.chapters || 3)));

  const analysis = analyzeTopic(premise);
  const seed = hashSeed(`${premise}|${genre}|${customHero}|${chapterCount}`, seedSalt);
  const rng = createRng(seed);

  const bp = STORY_GENRES[genre] || STORY_GENRES.Horror;
  const hero = customHero || pick(bp.defaultNames, rng);
  const ally = pick(bp.allyNames, rng);
  const antagonist = pick(bp.antagonistNames, rng);
  const setting = pick(bp.settings, rng);
  const atmosphere = pick(bp.atmosphere, rng);
  const conflict = pick(bp.conflicts, rng);

  const storyTitle = pick(bp.titlePatterns, rng)(
    analysis.primaryKeyword,
    analysis.secondaryKeyword,
  );

  const logline = `A ${genre.toLowerCase()} tale following ${hero} and ${ally} inside a ${setting}, where ${premise.charAt(0).toLowerCase() + premise.slice(1)} triggers a confrontation with ${antagonist}.`;

  const chapterBeats = [
    {
      heading: 'Chapter 1: The Inciting Threshold',
      body: `The air smelled of ${atmosphere} as ${hero} arrived at the ${setting}. Everything felt ordinary until ${premise.toLowerCase()}. Within minutes, ${ally} uncovered the unsettling pattern: ${conflict}.\n\n${bp.dialogues.opening(hero, ally, premise)}`,
    },
    {
      heading: 'Chapter 2: Escalation & Hidden Truth',
      body: `Searching deeper into the mystery of ${analysis.primaryKeyword.toLowerCase()}, ${hero} realized that ${antagonist} had been shaping events from the shadows. Every clue pointed back to the moment ${premise.toLowerCase()}, turning caution into urgency.\n\n${bp.dialogues.midpoint(hero, antagonist, analysis.primaryKeyword)}`,
    },
    {
      heading: 'Chapter 3: The Turning Point',
      body: `Cornered inside the ${setting} with time running out, ${hero} and ${ally} improvised using the one clue everyone else overlooked. What began with ${premise.toLowerCase()} now demanded an irreversible choice—one that would decide who walked out unchanged.\n\n${bp.dialogues.climax(hero, ally, premise)}`,
    },
    {
      heading: 'Chapter 4: Aftermath & Lingering Echo',
      body: `By dawn, the ${setting} looked deceptively peaceful. ${hero} stood beside ${ally}, reviewing the final notes on ${analysis.primaryKeyword.toLowerCase()}. The immediate threat of ${antagonist} had passed, yet both knew the quiet aftermath held one final question waiting for another night.`,
    },
  ];

  const sections: GeneratedSection[] = [
    {
      heading: 'Story Logline & Premise',
      subtitle: `${genre} · ${chapterCount} Chapters`,
      body: logline,
    },
    {
      heading: 'Cast of Characters',
      body: 'Key figures driving the narrative tension:',
      listItems: [
        {
          title: hero,
          tag: 'Protagonist',
          detail: `Observant, determined, and personally drawn into ${premise.toLowerCase()}.`,
        },
        {
          title: ally,
          tag: 'Key Ally',
          detail: `Brings specialized insight inside the ${setting} when pressure peaks.`,
        },
        {
          title: antagonist,
          tag: 'Opposing Force',
          detail: `The shadow catalyst behind ${analysis.primaryKeyword.toLowerCase()}.`,
        },
      ],
    },
    ...chapterBeats.slice(0, chapterCount),
  ];

  return {
    toolId: 'story-generator',
    toolName: 'Story Generator',
    title: storyTitle,
    summary: `${genre} · Protagonist: ${hero} · ${chapterCount} Chapters`,
    sections,
    plainText: sectionsToPlainText(storyTitle, logline, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 3. VIRAL TITLE GENERATOR (20 Creative YouTube Titles)
// ---------------------------------------------------------------------------

export function generateViralTitles(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const topicRaw = String(inputs.topic || '').trim();
  const angle = String(inputs.angle || 'Mixed High-CTR');
  const analysis = analyzeTopic(topicRaw);
  const seed = hashSeed(`${topicRaw}|${angle}`, seedSalt);
  const rng = createRng(seed);

  const kw = analysis.titleCase;
  const p = analysis.primaryKeyword;

  const blueprints: { title: string; tag: string }[] = [
    { title: `I Tried ${kw} for 30 Days — Here Is What Actually Happened`, tag: 'Experiment' },
    { title: `Stop Doing ${kw} Wrong (Do This Instead)`, tag: 'Pattern Interrupt' },
    { title: `The Unspoken Truth About ${kw} Nobody Mentions`, tag: 'Curiosity Gap' },
    { title: `How ${kw} Quietly Changes Everything in 2026`, tag: 'Timely Trend' },
    { title: `7 ${p} Mistakes Costing You Huge Results`, tag: 'Pain Point' },
    { title: `Why 95% of Beginners Quit ${kw} Too Early`, tag: 'Contrarian' },
    { title: `From Zero to Mastery: The Complete ${kw} Blueprint`, tag: 'Transformation' },
    { title: `What Nobody Tells You Before Starting ${kw}`, tag: 'Insider Warning' },
    { title: `I Tested Every ${p} Method So You Don’t Have To`, tag: 'Comparison' },
    { title: `The 10-Minute ${kw} Habit That Beats Hours of Effort`, tag: 'Time Leverage' },
    { title: `Is ${kw} Still Worth It? Honest Breakdown`, tag: 'Debate' },
    { title: `How One Tiny Shift Fixed My Entire ${p} Workflow`, tag: 'Micro-Story' },
    { title: `The Dark Side of ${kw} (And How to Avoid It)`, tag: 'Tension' },
    { title: `Watch This Before You Spend a Dollar on ${p}`, tag: 'Buyer Guard' },
    { title: `Simple vs. Pro: ${kw} at Every Level`, tag: 'Skill Tiers' },
    { title: `Why Smart Creators Are Ditching Old ${p} Advice`, tag: 'Contrarian' },
    { title: `5 Underrated ${p} Tricks Top Performers Use Daily`, tag: 'Secret List' },
    { title: `If I Had to Restart ${kw} From Scratch Today`, tag: 'Reset Playbook' },
    { title: `The Real Reason Your ${p} Results Stalled`, tag: 'Diagnostic' },
    { title: `48 Hours With ${kw}: Raw Results & Lessons`, tag: 'Case Study' },
    { title: `Don’t Copy Trends—Master This ${p} Principle First`, tag: 'Authority' },
    { title: `The Fastest Way to Level Up ${kw} Without Burnout`, tag: 'Efficiency' },
    { title: `I Broke Down 100 ${p} Examples — Only 3 Rules Matter`, tag: 'Data Synthesis' },
    { title: `How to Make ${kw} Effortless in Half the Time`, tag: 'Outcome Promise' },
  ];

  const prioritized = shuffle(blueprints, rng).slice(0, 20);

  const sections: GeneratedSection[] = [
    {
      heading: `20 High-CTR Titles for "${analysis.titleCase}"`,
      subtitle: `Strategy: ${angle} · Click any title to copy individually or export all 20`,
      body: '',
      listItems: prioritized.map((item) => ({
        title: item.title,
        tag: item.tag,
      })),
    },
  ];

  const title = `20 Viral Titles: ${analysis.titleCase}`;
  const summary = `${angle} · 20 YouTube Title Variations`;

  return {
    toolId: 'viral-titles',
    toolName: 'Viral Title Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 4. INSTAGRAM CAPTION GENERATOR
// ---------------------------------------------------------------------------

export function generateInstagramCaptions(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const topicRaw = String(inputs.topic || '').trim();
  const vibe = String(inputs.vibe || 'Witty & Relatable');
  const includeEmojis = Boolean(inputs.includeEmojis);
  const analysis = analyzeTopic(topicRaw);
  const seed = hashSeed(`${topicRaw}|${vibe}|${includeEmojis}`, seedSalt);
  const rng = createRng(seed);

  const e = (symbol: string) => (includeEmojis ? `${symbol} ` : '');
  const kw = analysis.primaryKeyword.toLowerCase();

  const shortCaptions = [
    `${e('✨')}Built in quiet hours: ${analysis.clean}. Keep showing up.`,
    `${e('⚡')}Less noise, more ${kw}. ${capitalize(analysis.clean)} hits different when you stay consistent.`,
    `${e('🎯')}Plot twist: ${analysis.clean.toLowerCase()} was the turning point all along.`,
  ];

  const mediumCaptions = [
    `${e('🎬')}Nobody sees the drafts behind ${analysis.clean.toLowerCase()}.\n\nEvery late night tinkering with ${kw} adds up faster than you think. Save this reminder for the days progress feels invisible.`,
    `${e('💡')}Honest note on ${analysis.clean.toLowerCase()}:\n\nYou do not need perfect gear or permission—just enough nerve to publish version one and learn in public.`,
  ];

  const carouselCaptions = [
    `${e('📌')}${analysis.titleCase} — 3 lessons I wish I knew sooner:\n\n01. Clarity always outperforms perfection.\n02. Small daily reps beat sporadic bursts.\n03. Document the process while you build.\n\nSwipe through and bookmark the slide you needed most today.`,
  ];

  const ctas = shuffle(
    [
      'Drop a "YES" below if you are building something right now.',
      'Save this post so you can revisit it before your next project.',
      'Tag a friend who needs to see this reminder today.',
      'Which slide resonated most? Tell me in the comments.',
      'Share this to your story if you relate to the grind.',
    ],
    rng,
  ).slice(0, 4);

  const hashtags = [
    `#${analysis.compactTag}`,
    `#${kw}creator`,
    `#${kw}tips`,
    `#${kw}community`,
    '#contentcreator',
    '#creativeprocess',
    '#digitalstorytelling',
    '#buildinpublic',
    '#creatorhub',
    '#reelsdaily',
    '#instagramgrowth',
    '#mindsetshift',
    '#behindthescenes',
    '#dailyinspiration',
    '#visualcraft',
  ];

  const sections: GeneratedSection[] = [
    {
      heading: 'Caption Variations (Short, Story & Carousel)',
      subtitle: `Tone: ${vibe}`,
      body: '',
      listItems: [
        {
          title: 'Short & Punchy',
          tag: 'Reels / Photo',
          detail: pick(shortCaptions, rng),
        },
        {
          title: 'Relatable Story Caption',
          tag: 'Feed Post',
          detail: pick(mediumCaptions, rng),
        },
        {
          title: 'Structured Carousel Caption',
          tag: 'Saveable Post',
          detail: carouselCaptions[0],
        },
      ],
    },
    {
      heading: 'Call-to-Action Hooks',
      body: '',
      listItems: ctas.map((cta, idx) => ({
        title: `CTA Option ${idx + 1}`,
        detail: cta,
      })),
    },
    {
      heading: 'Curated Hashtag Stack',
      body: hashtags.join(' '),
    },
  ];

  const title = `Instagram Captions: ${analysis.titleCase}`;
  const summary = `${vibe} · 3 Captions · 4 CTAs · 15 Hashtags`;

  return {
    toolId: 'instagram-captions',
    toolName: 'Instagram Caption Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 5. VIDEO IDEA GENERATOR (30 Creative Video Ideas)
// ---------------------------------------------------------------------------

const NICHE_TEMPLATES: Record<string, string[]> = {
  'Tech & AI': [
    'The hidden software workflow replacing 3 paid subscriptions',
    'I built a complete desk setup using only secondhand gear',
    '5 keyboard shortcuts and automations saving 6 hours every week',
    'Why minimal hardware beats flagship specs for real creators',
    'Testing free open-source tools against industry giants',
    'What happens when you audit every app on your phone for 7 days',
  ],
  Gaming: [
    'Beating an impossible level using only starter equipment',
    'The forgotten mechanic that secretly broke this classic game',
    'Why indie games feel more memorable than $300M blockbusters',
    '100 hours in hard mode: what changed in how I play',
    'Ranking every boss fight by design genius instead of difficulty',
    'How sound design creates tension without a single jump scare',
  ],
  'Finance & Business': [
    'Breaking down a $0-to-$5k solo side project step by step',
    '3 pricing mistakes freelancers make in their first year',
    'How tiny digital templates generate recurring weekend income',
    'I tracked every impulse purchase for 30 days—here is the leak',
    'Why boring local businesses often outperform flashy startups',
    'The 1-page financial dashboard anyone can maintain in 5 minutes',
  ],
  'Fitness & Health': [
    'What 10,000 daily steps for 60 days actually changes',
    '5 mobility drills fixing desk posture in under 8 minutes',
    'High-protein 10-minute meals for busy weeknights',
    'The sleep timing adjustment that boosted morning energy',
    'Beginner form mistakes silently stalling strength gains',
    'Zero-equipment home circuit you can finish in a studio apartment',
  ],
  'True Crime & Mystery': [
    'The maritime disappearance that stumped investigators for decades',
    'How a single misplaced receipt cracked an airtight alibi',
    'Inside the world’s strangest unsolved cipher',
    'Three urban legends that turned out to have real historical roots',
    'The museum heist executed in under four minutes',
    'What forensic acoustics revealed about a 1970s broadcast',
  ],
  'Lifestyle & Productivity': [
    'My Sunday 25-minute reset for a calm, focused week',
    'I deleted algorithmic feeds for 14 days—honest results',
    'How a paper pocket notebook outsmarted every task app',
    'Designing an evening wind-down routine that actually sticks',
    'The 2-minute rule applied to digital clutter and email',
    'Why doing less on purpose doubled what I finished',
  ],
  'Education & Science': [
    'Why the sky looks different at twilight explained visually',
    'The counterintuitive math puzzle that fools PhDs',
    'How deep-sea creatures survive crushing pressure',
    'Visualizing the true scale of our solar system in a park',
    'The accidental kitchen discovery behind modern materials',
    'How memory palaces let you recall 50 items effortlessly',
  ],
  'Entertainment & Challenges': [
    '24 hours creating a short film with a $20 prop budget',
    'I let a dice roll decide every creative choice for a day',
    'Recreating iconic movie lighting using only household lamps',
    'Can we write, shoot, and edit a music video in 6 hours?',
    'Comparing nostalgic childhood snacks blindfolded',
    'Turning viewer comments into a live 30-minute build challenge',
  ],
};

export function generateVideoIdeas(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const niche = String(inputs.niche || 'Tech & AI');
  const keyword = String(inputs.keyword || '').trim();
  const analysis = analyzeTopic(keyword || niche);
  const seed = hashSeed(`${niche}|${keyword}`, seedSalt);
  const rng = createRng(seed);

  const kwLabel = keyword ? ` (${analysis.titleCase})` : '';
  const nicheSeeds = NICHE_TEMPLATES[niche] || NICHE_TEMPLATES['Tech & AI'];
  const formats = ['Deep Dive', '60s Short', 'Challenge', 'Tutorial', 'Case Study', 'Myth Bust'];

  const dynamicFormulas = [
    `The Complete Beginner Roadmap to ${analysis.titleCase} in 2026`,
    `I Tested the Top 5 ${analysis.primaryKeyword} Strategies for 14 Days`,
    `Why Everyone in ${niche} Is Talking About ${analysis.primaryKeyword} Right Now`,
    `7 Rookie Mistakes in ${niche}${kwLabel} You Can Fix Today`,
    `Zero-Budget vs. Pro Setup: ${analysis.titleCase} Blind Test`,
    `The 15-Minute Daily Routine Behind Consistent ${niche} Growth`,
    `What 100 Hours Studying ${analysis.primaryKeyword} Taught Me`,
    `Stop Overcomplicating ${analysis.titleCase} — Use This 3-Part System`,
    `Behind the Scenes: My Real ${niche} Workflow From Scratch`,
    `The Underrated ${analysis.primaryKeyword} Tool Saving Creators Hours`,
    `If I Started a ${niche} Channel From Zero Today`,
    `Reacting to Old ${niche} Advice That Aged Terribly`,
    `How to Turn One ${analysis.primaryKeyword} Idea Into 10 Pieces of Content`,
    `The Psychology Behind Viral ${niche} Storytelling`,
    `24-Hour Sprint: Completing a Full ${analysis.titleCase} Project`,
    `3 Metrics That Actually Matter in ${niche} (Ignore the Rest)`,
    `How to Build Momentum in ${niche} Without Daily Uploads`,
    `Comparing Classic vs. Modern ${analysis.primaryKeyword} Techniques`,
    `The Single Question That Unlocks Better ${niche} Ideas`,
    `A Honest Review of What Failed in My ${analysis.primaryKeyword} Journey`,
    `5 Micro-Habits Separately Elevating Top ${niche} Channels`,
    `How to Hook Viewers in the First 4 Seconds on ${analysis.titleCase}`,
    `Deconstructing the Most Rewatched Moment in ${niche}`,
    `Weekend Project: Building Something Real With ${analysis.primaryKeyword}`,
  ];

  const combined = shuffle([...nicheSeeds, ...dynamicFormulas], rng).slice(0, 30);

  const sections: GeneratedSection[] = [
    {
      heading: `30 Video Ideas for ${niche}${kwLabel}`,
      subtitle: 'Balanced across Shorts, Deep Dives, Tutorials, and Story Challenges',
      body: '',
      listItems: combined.map((idea, idx) => ({
        title: idea,
        tag: formats[(idx + Math.floor(rng() * formats.length)) % formats.length],
        detail: `Hook angle: Open on the concrete contrast or tension inside "${idea.slice(0, 48)}..." within 4 seconds.`,
      })),
    },
  ];

  const title = `30 Video Ideas: ${niche}${kwLabel}`;
  const summary = `${niche} · 30 Actionable Concepts`;

  return {
    toolId: 'video-ideas',
    toolName: 'Video Idea Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 6. BUSINESS NAME GENERATOR
// ---------------------------------------------------------------------------

export function generateBusinessNames(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const keywordsRaw = String(inputs.keywords || '').trim();
  const style = String(inputs.style || 'Modern Tech');
  const analysis = analyzeTopic(keywordsRaw);
  const seed = hashSeed(`${keywordsRaw}|${style}`, seedSalt);
  const rng = createRng(seed);

  const r1 = analysis.primaryKeyword;
  const r2 = analysis.secondaryKeyword === r1 ? 'Studio' : analysis.secondaryKeyword;
  const stem = r1.slice(0, Math.max(3, Math.min(5, r1.length)));

  const stylePacks: Record<string, { prefixes: string[]; suffixes: string[]; descriptors: string[] }> = {
    'Modern Tech': {
      prefixes: ['Nova', 'Velo', 'Apex', 'Kineti', 'Lumen', 'Strata'],
      suffixes: ['Labs', 'Grid', 'Works', 'ly', 'ify', 'Forge', 'OS', 'Stack'],
      descriptors: ['Systems', 'Collective', 'Digital', 'Interactive'],
    },
    'Luxury & Minimal': {
      prefixes: ['Atelier', 'Maison', 'Sable', 'Vesper', 'Onyx', 'Noir'],
      suffixes: ['House', 'Co.', 'Studio', 'Atelier', 'Form', 'Reserve'],
      descriptors: ['Edition', 'Archive', 'Curated', 'Signature'],
    },
    'Playful & Catchy': {
      prefixes: ['Pop', 'Zippy', 'Bright', 'Spark', 'Mellow', 'Fizz'],
      suffixes: ['Box', 'Club', 'Nest', 'Loop', 'Sprout', 'Crew'],
      descriptors: ['Factory', 'Guild', 'Playground', 'HQ'],
    },
    'Compound & Classic': {
      prefixes: ['North', 'True', 'Iron', 'Oak', 'Summit', 'Prime'],
      suffixes: ['Craft', 'Bridge', 'Harbor', 'Anchor', 'Foundry', 'Partners'],
      descriptors: ['Group', 'Supply', 'Ventures', 'Guild'],
    },
    'Abstract / Coined': {
      prefixes: ['Zyn', 'Kora', 'Vex', 'Orbi', 'Tala', 'Aero'],
      suffixes: ['ra', 'ix', 'on', 'ova', 'is', 'um'],
      descriptors: ['Media', 'Labs', 'Network', 'Dynamics'],
    },
  };

  const pack = stylePacks[style] || stylePacks['Modern Tech'];
  const candidates = new Set<string>();

  candidates.add(`${r1} ${pick(pack.suffixes, rng)}`);
  candidates.add(`${pick(pack.prefixes, rng)}${r1}`);
  candidates.add(`${stem}${pick(pack.suffixes, rng).toLowerCase()}`);
  candidates.add(`${r1} & ${r2}`);
  candidates.add(`${r1} ${pick(pack.descriptors, rng)}`);

  let safety = 0;
  while (candidates.size < 20 && safety < 120) {
    safety++;
    const mode = safety % 5;
    if (mode === 0) {
      candidates.add(`${pick(pack.prefixes, rng)} ${r1}`);
    } else if (mode === 1) {
      candidates.add(`${r1}${pick(pack.suffixes, rng)}`);
    } else if (mode === 2) {
      candidates.add(`${stem}${pick(pack.suffixes, rng).toLowerCase()}`);
    } else if (mode === 3) {
      candidates.add(`${pick(pack.prefixes, rng)} ${r2}`);
    } else {
      candidates.add(`${r1} ${r2} ${pick(pack.descriptors, rng)}`);
    }
  }

  const namesList = Array.from(candidates).slice(0, 20);
  const taglines = [
    `Crafted for clarity in ${analysis.clean.toLowerCase()}.`,
    `Where ${r1.toLowerCase()} meets effortless execution.`,
    `Built for modern creators and teams.`,
    `Simple tools. Bold outcomes.`,
  ];

  const sections: GeneratedSection[] = [
    {
      heading: `20 Brandable Names (${style})`,
      subtitle: `Root keywords: ${analysis.clean}`,
      body: '',
      listItems: namesList.map((name, i) => {
        const handle = `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        return {
          title: name,
          tag: handle,
          detail: `Tagline direction: "${taglines[i % taglines.length]}"`,
        };
      }),
    },
  ];

  const title = `Business Names: ${analysis.titleCase}`;
  const summary = `${style} · 20 Brand Concepts & Handles`;

  return {
    toolId: 'business-names',
    toolName: 'Business Name Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 7. THUMBNAIL PROMPT GENERATOR
// ---------------------------------------------------------------------------

export function generateThumbnailPrompts(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const concept = String(inputs.concept || '').trim();
  const visualStyle = String(inputs.visualStyle || 'Cinematic Dark Documentary');
  const colorMood = String(inputs.colorMood || 'Electric Purple & Blue');
  const analysis = analyzeTopic(concept);
  const seed = hashSeed(`${concept}|${visualStyle}|${colorMood}`, seedSalt);
  const rng = createRng(seed);

  const lensChoices = ['35mm f/1.4 shallow depth of field', '24mm dramatic wide-angle', '50mm crisp editorial portrait'];
  const overlaySuggestions = [
    `${analysis.primaryKeyword.toUpperCase()} TRUTH`,
    `WAIT FOR IT`,
    `NO ONE KNEW`,
    `THE ${analysis.primaryKeyword.toUpperCase()} SHIFT`,
  ];

  const prompt1 = `YouTube thumbnail composition, 16:9 widescreen, ${visualStyle.toLowerCase()} aesthetic depicting ${analysis.clean}. Foreground focal subject placed on the right third with sharp edge lighting in ${colorMood.toLowerCase()}, clean negative space on the left third for bold typography, shot on ${pick(lensChoices, rng)}, ultra-crisp micro-contrast, zero clutter, photorealistic editorial grade.`;
  const prompt2 = `Split-frame high-contrast YouTube thumbnail illustrating "${analysis.clean}", left side muted desaturated slate showing the problem, right side illuminated in ${colorMood.toLowerCase()} rim lighting showing the breakthrough, dramatic chiaroscuro shadows, clean studio background, 8k detail, designed for instant readability at mobile size.`;
  const prompt3 = `Atmospheric macro and mid-shot thumbnail focal scene centered on ${analysis.primaryKeyword.toLowerCase()} within the context of ${analysis.clean}, ${visualStyle.toLowerCase()} framing, volumetric haze catching ${colorMood.toLowerCase()} highlights, strong figure-ground separation, no embedded text, commercial studio finish.`;

  const sections: GeneratedSection[] = [
    {
      heading: '3 Image-Generation Prompts',
      subtitle: `${visualStyle} · ${colorMood} · 16:9 Aspect Ratio`,
      body: '',
      listItems: [
        {
          title: 'Prompt 1 — Rule-of-Thirds Focal Anchor',
          tag: 'Best Overall CTR',
          detail: prompt1,
        },
        {
          title: 'Prompt 2 — Before vs. After Split Contrast',
          tag: 'Comparison Hook',
          detail: prompt2,
        },
        {
          title: 'Prompt 3 — Atmospheric Story Close-Up',
          tag: 'Documentary Feel',
          detail: prompt3,
        },
      ],
    },
    {
      heading: 'Overlay Text & Layout Notes',
      body: `Keep thumbnail text to 2–3 large words maximum in a heavy geometric sans-serif font with subtle drop shadow. Recommended overlay ideas:\n• ${overlaySuggestions[0]}\n• ${overlaySuggestions[1]}\n• ${overlaySuggestions[2]}`,
    },
  ];

  const title = `Thumbnail Prompts: ${analysis.titleCase}`;
  const summary = `${visualStyle} · ${colorMood}`;

  return {
    toolId: 'thumbnail-prompts',
    toolName: 'Thumbnail Prompt Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 8. HASHTAG STRATEGY GENERATOR
// ---------------------------------------------------------------------------

export function generateHashtags(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const topicRaw = String(inputs.topic || '').trim();
  const platform = String(inputs.platform || 'Instagram');
  const analysis = analyzeTopic(topicRaw);
  const seed = hashSeed(`${topicRaw}|${platform}`, seedSalt);
  const rng = createRng(seed);

  const p1 = analysis.primaryKeyword.toLowerCase();
  const p2 = analysis.secondaryKeyword.toLowerCase();
  const compact = analysis.compactTag;

  const discovery = shuffle(
    [`#${p1}`, '#contentcreator', '#viralreels', '#creativeworkflow', '#trendingnow', '#storytelling', '#digitalcreator', '#explorepage'],
    rng,
  ).slice(0, 6);

  const community = shuffle(
    [`#${p1}community`, `#${p1}tips`, `#${p2}craft`, '#creatorstudio', '#behindthescenes', '#indiecreator', '#learnontiktok', '#growthmindset'],
    rng,
  ).slice(0, 8);

  const hyperNiche = [
    `#${compact}`,
    `#${p1}${p2}`,
    `#${p1}guide`,
    `#${p1}2026`,
    `#${p2}inspiration`,
    `#${p1}process`,
  ];

  const recommendedStack =
    platform === 'LinkedIn' || platform === 'X / Twitter'
      ? [...hyperNiche.slice(0, 3), ...discovery.slice(0, 2)]
      : [...hyperNiche, ...community.slice(0, 6), ...discovery.slice(0, 4)];

  const sections: GeneratedSection[] = [
    {
      heading: `Ready-to-Paste ${platform} Stack`,
      subtitle: 'Balanced to maximize topical relevance without triggering spam filters',
      body: recommendedStack.join(' '),
    },
    {
      heading: '3-Tier Tag Breakdown',
      body: '',
      listItems: [
        {
          title: 'Hyper-Niche Specific (Highest Relevance)',
          tag: `${hyperNiche.length} Tags`,
          detail: hyperNiche.join(' '),
        },
        {
          title: 'Mid-Size Community Tags',
          tag: `${community.length} Tags`,
          detail: community.join(' '),
        },
        {
          title: 'Broad Discovery Tags',
          tag: `${discovery.length} Tags`,
          detail: discovery.join(' '),
        },
      ],
    },
  ];

  const title = `Hashtag Strategy: ${analysis.titleCase}`;
  const summary = `${platform} · 3-Tier Balanced Stack`;

  return {
    toolId: 'hashtags',
    toolName: 'Hashtag Strategy Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 9. BLOG CONTENT & OUTLINE GENERATOR
// ---------------------------------------------------------------------------

export function generateBlogContent(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const topicRaw = String(inputs.topic || '').trim();
  const audience = String(inputs.audience || 'Creators');
  const length = String(inputs.length || 'Standard Guide (~1200w)');
  const analysis = analyzeTopic(topicRaw);
  const seed = hashSeed(`${topicRaw}|${audience}|${length}`, seedSalt);
  const rng = createRng(seed);

  const seoTitle = pick(
    [
      `${analysis.titleCase}: Practical Playbook for ${audience}`,
      `How to Master ${analysis.titleCase} (Step-by-Step Guide)`,
      `${analysis.titleCase} Explained: Frameworks, Mistakes & Tips`,
    ],
    rng,
  );

  const metaDescription = `Learn how ${audience.toLowerCase()} can apply ${analysis.clean.toLowerCase()} step by step. Includes proven workflows, pitfalls to avoid, and actionable checklists.`;

  const introDraft = `Most ${audience.toLowerCase()} approach ${analysis.clean.toLowerCase()} by copying surface tactics without understanding the underlying sequence. The result is predictable: wasted hours and inconsistent output.\n\nIn this guide, we strip away the noise and walk through a repeatable system for ${analysis.primaryKeyword.toLowerCase()}—giving you clear checkpoints you can implement right away.`;

  const outlinePoints = [
    {
      title: `H2: Why ${analysis.primaryKeyword} Matters More Than Ever`,
      detail: `H3: Common myths holding ${audience.toLowerCase()} back · H3: The core shift from busywork to leverage.`,
    },
    {
      title: `H2: Step-by-Step Blueprint for ${analysis.titleCase}`,
      detail: `H3: Phase 1 — Setup & baseline audit · H3: Phase 2 — Execution cadence · H3: Phase 3 — Iteration loop.`,
    },
    {
      title: `H2: 3 Pitfalls to Avoid Early On`,
      detail: `H3: Over-optimizing too soon · H3: Ignoring feedback signals · H3: Skipping consistent review.`,
    },
    {
      title: `H2: Quick-Start Checklist & Next Steps`,
      detail: `H3: Your 30-minute starter sprint · H3: Measuring progress weekly.`,
    },
  ];

  const conclusionDraft = `Mastering ${analysis.clean.toLowerCase()} is not about doing everything at once—it is about executing the right fundamentals consistently. Start with Step 1 today, keep notes on what works for your workflow, and refine each week.`;

  const sections: GeneratedSection[] = [
    {
      heading: 'SEO Metadata & Slug',
      subtitle: `${length} · Audience: ${audience}`,
      body: `SEO Title: ${seoTitle}\nURL Slug: /blog/${analysis.slug}\nMeta Description (${metaDescription.length} chars): ${metaDescription}`,
    },
    {
      heading: 'Draft Introduction',
      body: introDraft,
    },
    {
      heading: 'Structured H2 / H3 Article Outline',
      body: '',
      listItems: outlinePoints,
    },
    {
      heading: 'Draft Conclusion',
      body: conclusionDraft,
    },
  ];

  const title = `Blog Draft: ${seoTitle}`;
  const summary = `${audience} · ${length} · SEO Ready`;

  return {
    toolId: 'blog-content',
    toolName: 'Blog Content & Outline Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 10. LOGO CONCEPT BRIEF GENERATOR
// ---------------------------------------------------------------------------

export function generateLogoConcepts(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const brandName = String(inputs.brandName || '').trim();
  const industry = String(inputs.industry || '').trim();
  const symbolStyle = String(inputs.symbolStyle || 'Geometric Monogram');
  const analysis = analyzeTopic(`${brandName} ${industry}`);
  const seed = hashSeed(`${brandName}|${industry}|${symbolStyle}`, seedSalt);
  const rng = createRng(seed);

  const initials = brandName
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 3) || 'FX';

  const palettes = [
    [
      { name: 'Obsidian', hex: '#090B12' },
      { name: 'Electric Indigo', hex: '#6366F1' },
      { name: 'Royal Blue', hex: '#2563EB' },
      { name: 'Mist White', hex: '#F1F5F9' },
    ],
    [
      { name: 'Midnight Slate', hex: '#0F172A' },
      { name: 'Ultraviolet', hex: '#7C3AED' },
      { name: 'Ice Cyan', hex: '#38BDF8' },
      { name: 'Platinum', hex: '#E2E8F0' },
    ],
    [
      { name: 'Carbon', hex: '#111827' },
      { name: 'Cobalt', hex: '#3B82F6' },
      { name: 'Amber Accent', hex: '#F59E0B' },
      { name: 'Porcelain', hex: '#F8FAFC' },
    ],
  ];

  const chosenPalette = pick(palettes, rng);

  const concepts = [
    {
      title: `Concept A — Precision "${initials}" Negative-Space Mark`,
      tag: symbolStyle,
      detail: `Construct an interlocking ${initials} monogram carved inside a chamfered square frame representing ${industry}. Pair with Outfit SemiBold wordmark.`,
    },
    {
      title: 'Concept B — Kinetic Prism Icon',
      tag: 'Scalable App Icon',
      detail: `Two overlapping geometric facets suggesting forward motion and creative clarity for ${brandName}. Clean at 16px favicon size and 4K banners.`,
    },
    {
      title: 'Concept C — Editorial Ligature Wordmark',
      tag: 'Minimal Identity',
      detail: `Custom-kerned uppercase logotype where the crossbar subtly echoes a ${analysis.secondaryKeyword.toLowerCase()} motif.`,
    },
    {
      title: 'Concept D — Framed Studio Seal',
      tag: 'Merch & Watermark',
      detail: `Circular hairline badge surrounding the ${brandName} wordmark—ideal for YouTube channel avatars, stamps, and video corner bugs.`,
    },
  ];

  const sections: GeneratedSection[] = [
    {
      heading: `Brand Color Palette for ${brandName}`,
      subtitle: `Industry: ${industry} · Direction: ${symbolStyle}`,
      body: 'Balanced dark-first palette with high contrast for profile avatars, overlays, and light stationery.',
      swatches: chosenPalette,
    },
    {
      heading: '4 Visual Logo Concept Briefs',
      body: '',
      listItems: concepts,
    },
    {
      heading: 'Vector / Designer Brief Prompt',
      body: `Minimalist vector logo design for "${brandName}" (${industry}), ${symbolStyle.toLowerCase()} incorporating clean "${initials}" geometry, flat solid shapes on dark obsidian background, crisp geometric balance, Swiss grid precision, zero gradients in base SVG mark, scalable monochrome + indigo accent variant.`,
    },
  ];

  const title = `Logo Concepts: ${brandName}`;
  const summary = `${symbolStyle} · 4 Visual Directions · Color Swatches`;

  return {
    toolId: 'logo-concepts',
    toolName: 'Logo Concept Brief Generator',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// 11. AI-STYLE TEXT PROMPT BUILDER
// ---------------------------------------------------------------------------

export function generateAIPrompt(
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  const goal = String(inputs.goal || '').trim();
  const format = String(inputs.format || 'Step-by-Step Guide');
  const tone = String(inputs.tone || 'Expert & Direct');
  const analysis = analyzeTopic(goal);
  const seed = hashSeed(`${goal}|${format}|${tone}`, seedSalt);
  const rng = createRng(seed);

  const roles: Record<string, string> = {
    'Step-by-Step Guide': 'Senior Creative Strategist & Process Architect',
    'Persona Roleplay': 'Veteran Industry Mentor & Editorial Director',
    'Structured Table': 'Data-Driven Content Analyst',
    'Creative Brainstorm': 'Lead Concept Director & Viral Storyteller',
    'Critique & Audit': 'Brutally Honest Conversion & Clarity Editor',
  };

  const role = roles[format] || roles['Step-by-Step Guide'];

  const masterPrompt = [
    `# ROLE`,
    `Act as a ${role}. Communicate in a ${tone.toLowerCase()} voice—clear, specific, and free of filler.`,
    ``,
    `# OBJECTIVE`,
    `Help me accomplish the following goal: "${goal}".`,
    ``,
    `# INSTRUCTIONS`,
    `1. First, identify the core audience intent and the single biggest bottleneck related to ${analysis.primaryKeyword.toLowerCase()}.`,
    `2. Deliver the response strictly as a ${format.toLowerCase()} with concrete examples tailored to ${analysis.clean}.`,
    `3. Avoid generic buzzwords; prioritize actionable steps, clear headlines, and measurable next actions.`,
    `4. End with 3 quick refinement questions so we can iterate on the strongest angle.`,
    ``,
    `# OUTPUT CONSTRAINTS`,
    `- Keep paragraphs scannable (2–3 sentences max).`,
    `- Highlight the highest-impact recommendation first.`,
    `- Include a ready-to-use template or checklist at the end.`,
  ].join('\n');

  const variations = shuffle(
    [
      {
        title: 'Strict 80/20 Constraint Add-On',
        detail: 'Append: "Limit your advice to the top 20% of actions that produce 80% of the outcome."',
      },
      {
        title: 'Multi-Option Fork Add-On',
        detail: 'Append: "Provide 3 contrasting directions: Safe, Bold, and Contrarian."',
      },
      {
        title: 'Self-Critique Pass Add-On',
        detail: 'Append: "After generating the first draft, critique its weakest section and rewrite it."',
      },
    ],
    rng,
  );

  const sections: GeneratedSection[] = [
    {
      heading: 'Copy-Ready Master Prompt',
      subtitle: `${format} · Tone: ${tone}`,
      body: masterPrompt,
    },
    {
      heading: 'Optional Precision Modifiers',
      body: '',
      listItems: variations,
    },
  ];

  const title = `Prompt Blueprint: ${analysis.titleCase}`;
  const summary = `${format} · ${tone}`;

  return {
    toolId: 'ai-prompts',
    toolName: 'AI-Style Text Prompt Builder',
    title,
    summary,
    sections,
    plainText: sectionsToPlainText(title, summary, sections),
    inputs,
    createdAt: new Date().toISOString(),
    seed,
  };
}

// ---------------------------------------------------------------------------
// DISPATCHER
// ---------------------------------------------------------------------------

export function runGenerator(
  toolId: ToolId,
  inputs: Record<string, string | boolean>,
  seedSalt = 0,
): GeneratedResult {
  switch (toolId) {
    case 'youtube-script':
      return generateYouTubeScript(inputs, seedSalt);
    case 'story-generator':
      return generateStory(inputs, seedSalt);
    case 'viral-titles':
      return generateViralTitles(inputs, seedSalt);
    case 'instagram-captions':
      return generateInstagramCaptions(inputs, seedSalt);
    case 'video-ideas':
      return generateVideoIdeas(inputs, seedSalt);
    case 'business-names':
      return generateBusinessNames(inputs, seedSalt);
    case 'thumbnail-prompts':
      return generateThumbnailPrompts(inputs, seedSalt);
    case 'hashtags':
      return generateHashtags(inputs, seedSalt);
    case 'blog-content':
      return generateBlogContent(inputs, seedSalt);
    case 'logo-concepts':
      return generateLogoConcepts(inputs, seedSalt);
    case 'ai-prompts':
      return generateAIPrompt(inputs, seedSalt);
  }
}
