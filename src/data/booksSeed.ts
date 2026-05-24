import { db } from '@/lib/firebase';
import { collection, getDocs, writeBatch, doc, serverTimestamp, query, limit } from 'firebase/firestore';

export interface BookSeed {
  title: string;
  author: string;
  category: string;
  description: string;
  readingOrder: number;
  tags: string[];
  status: string;
  shortSynopsis: string;
  coverImageUrl: string;
  pdfUrl: string;
  totalPages: number | null;
  isPublished: boolean;
}

export const INITIAL_BOOKS: BookSeed[] = [
  // DISCIPLINA
  {
    title: "Meditações",
    author: "Marco Aurélio",
    category: "Disciplina",
    description: "Reflexões estoicas para desenvolver autocontrole, disciplina emocional e clareza mental.",
    readingOrder: 1,
    tags: ["estoicismo", "disciplina", "filosofia", "autocontrole"],
    status: "pendente_de_midia",
    shortSynopsis: "Obra clássica de autodomínio e clareza interior.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Cartas de um Estoico",
    author: "Sêneca",
    category: "Disciplina",
    description: "Lições práticas sobre disciplina, resiliência e controle das emoções.",
    readingOrder: 2,
    tags: ["estoicismo", "disciplina", "resiliência"],
    status: "pendente_de_midia",
    shortSynopsis: "Reflexões diretas sobre firmeza moral e controle emocional.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Ética a Nicômaco",
    author: "Aristóteles",
    category: "Disciplina",
    description: "Obra clássica sobre virtude, equilíbrio e construção de hábitos morais.",
    readingOrder: 3,
    tags: ["filosofia", "virtude", "hábitos"],
    status: "pendente_de_midia",
    shortSynopsis: "Base filosófica para vida ética e disciplinada.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Hábitos Atômicos",
    author: "James Clear",
    category: "Disciplina",
    description: "Método prático para construir hábitos consistentes e eliminar comportamentos improdutivos.",
    readingOrder: 4,
    tags: ["hábitos", "disciplina", "performance"],
    status: "pendente_de_midia",
    shortSynopsis: "Guia prático para pequenas mudanças com grande impacto.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Eficiência Mental",
    author: "Arnold Bennett",
    category: "Disciplina",
    description: "Estratégias para administrar energia mental e viver com mais propósito.",
    readingOrder: 5,
    tags: ["clareza", "disciplina", "eficiência"],
    status: "pendente_de_midia",
    shortSynopsis: "Clareza mental aplicada à rotina e ao trabalho.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Poder do Hábito",
    author: "Charles Duhigg",
    category: "Disciplina",
    description: "Explica como hábitos são formados e como podem ser transformados.",
    readingOrder: 6,
    tags: ["hábitos", "comportamento", "mudança"],
    status: "pendente_de_midia",
    shortSynopsis: "Entenda a lógica por trás da formação de hábitos.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Milagre da Manhã",
    author: "Hal Elrod",
    category: "Disciplina",
    description: "Sistema de rotina matinal voltado para produtividade e evolução pessoal.",
    readingOrder: 7,
    tags: ["rotina", "produtividade", "disciplina"],
    status: "pendente_de_midia",
    shortSynopsis: "Método para começar o dia com intenção e performance.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Os Sete Hábitos das Pessoas Altamente Eficazes",
    author: "Stephen R. Covey",
    category: "Disciplina",
    description: "Princípios fundamentais para criar disciplina pessoal e efetividade.",
    readingOrder: 8,
    tags: ["hábitos", "liderança", "eficácia"],
    status: "pendente_de_midia",
    shortSynopsis: "Princípios atemporais para efetividade e responsabilidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "12 Regras para a Vida",
    author: "Jordan B. Peterson",
    category: "Disciplina",
    description: "Regras práticas para assumir responsabilidade e estruturar a própria vida.",
    readingOrder: 9,
    tags: ["responsabilidade", "ordem", "disciplina"],
    status: "pendente_de_midia",
    shortSynopsis: "Direcionamento prático para ordem, sentido e responsabilidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Sutil Arte de Ligar o Foda-se",
    author: "Mark Manson",
    category: "Disciplina",
    description: "Reflexões sobre maturidade emocional e foco no que realmente importa.",
    readingOrder: 10,
    tags: ["foco", "mentalidade", "autocontrole"],
    status: "pendente_de_midia",
    shortSynopsis: "Menos ruído, mais prioridade e maturidade emocional.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Essencialismo",
    author: "Greg McKeown",
    category: "Disciplina",
    description: "Método para eliminar excessos e concentrar energia no que gera resultado.",
    readingOrder: 11,
    tags: ["essencialismo", "foco", "prioridades"],
    status: "pendente_de_midia",
    shortSynopsis: "Foco absoluto no que é realmente essencial.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Por Que Fazemos o Que Fazemos",
    author: "Mário Sérgio Cortella",
    category: "Disciplina",
    description: "Reflexões sobre propósito, trabalho e construção consciente da rotina.",
    readingOrder: 12,
    tags: ["propósito", "disciplina", "vida"],
    status: "pendente_de_midia",
    shortSynopsis: "Consciência, propósito e responsabilidade no dia a dia.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },

  // FOCO
  {
    title: "O Princípio 80/20",
    author: "Richard Koch",
    category: "Foco",
    description: "Mostra como priorizar o que gera mais resultado com menos esforço.",
    readingOrder: 1,
    tags: ["prioridade", "foco", "produtividade"],
    status: "pendente_de_midia",
    shortSynopsis: "Poucas ações geram a maior parte dos resultados.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Única Coisa",
    author: "Gary Keller",
    category: "Foco",
    description: "Ensina a reduzir distrações e concentrar energia na prioridade máxima.",
    readingOrder: 2,
    tags: ["foco", "prioridade", "execução"],
    status: "pendente_de_midia",
    shortSynopsis: "Concentre-se no que realmente move o resultado.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Rápido e Devagar: Duas Formas de Pensar",
    author: "Daniel Kahneman",
    category: "Foco",
    description: "Explora como pensamos, decidimos e erramos no processo mental.",
    readingOrder: 3,
    tags: ["cognição", "decisão", "foco"],
    status: "pendente_de_midia",
    shortSynopsis: "Entenda os atalhos e armadilhas do pensamento.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Memória: Como Desenvolver, Treinar e Usar",
    author: "William Atkinson",
    category: "Foco",
    description: "Métodos para fortalecer memória, retenção e aprendizado aplicado.",
    readingOrder: 4,
    tags: ["memória", "aprendizado", "retenção"],
    status: "pendente_de_midia",
    shortSynopsis: "Técnicas para lembrar melhor e aprender com mais eficiência.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Pense de Novo",
    author: "Adam Grant",
    category: "Foco",
    description: "Incentiva revisão de crenças, flexibilidade mental e melhor tomada de decisão.",
    readingOrder: 5,
    tags: ["pensamento crítico", "revisão", "aprendizado"],
    status: "pendente_de_midia",
    shortSynopsis: "Pensar melhor exige coragem para rever o que já se acredita.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    category: "Foco",
    description: "Estratégia para trabalho profundo, foco intenso e produção de alto valor.",
    readingOrder: 6,
    tags: ["deep work", "concentração", "produtividade"],
    status: "pendente_de_midia",
    shortSynopsis: "Produza mais com menos dispersão e mais concentração.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Como Aprendemos",
    author: "Benedict Carey",
    category: "Foco",
    description: "Mostra como o cérebro aprende melhor quando há estratégia e revisão.",
    readingOrder: 7,
    tags: ["aprendizado", "foco", "memória"],
    status: "pendente_de_midia",
    shortSynopsis: "Aprender bem depende de método, revisão e contexto.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Andar do Bêbado",
    author: "Leonard Mlodinow",
    category: "Foco",
    description: "Explica como acaso, padrões e percepção influenciam o raciocínio humano.",
    readingOrder: 8,
    tags: ["mente", "percepção", "decisão"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura sobre lógica, acaso e interpretação da realidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "50 Conselhos de Escritores",
    author: "Vários Autores",
    category: "Foco",
    description: "Orientações práticas para melhorar escrita, pensamento e clareza.",
    readingOrder: 9,
    tags: ["escrita", "foco", "clareza"],
    status: "pendente_de_midia",
    shortSynopsis: "Ideias práticas para pensar e escrever com mais clareza.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },

  // MENTALIDADE
  {
    title: "A República",
    author: "Platão",
    category: "Mentalidade",
    description: "Discussão filosófica sobre justiça, conhecimento e organização da sociedade.",
    readingOrder: 1,
    tags: ["filosofia", "justiça", "sociedade"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma das obras mais importantes da filosofia ocidental.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Além do Bem e do Mal",
    author: "Nietzsche",
    category: "Mentalidade",
    description: "Questiona valores morais, pensamento rígido e verdades absolutas.",
    readingOrder: 2,
    tags: ["filosofia", "crítica", "valores"],
    status: "pendente_de_midia",
    shortSynopsis: "Convite à revisão profunda de crenças e valores.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Genealogia da Moral",
    author: "Nietzsche",
    category: "Mentalidade",
    description: "Investiga a origem dos valores morais e das estruturas de poder.",
    readingOrder: 3,
    tags: ["moral", "filosofia", "poder"],
    status: "pendente_de_midia",
    shortSynopsis: "Análise crítica da origem da moral e da culpa.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Interpretação dos Sonhos",
    author: "Freud",
    category: "Mentalidade",
    description: "Fundamenta a leitura simbólica dos sonhos e da psique humana.",
    readingOrder: 4,
    tags: ["psicologia", "sonhos", "inconsciente"],
    status: "pendente_de_midia",
    shortSynopsis: "Obra central para compreender o inconsciente.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Homem e Seus Símbolos",
    author: "Carl Jung",
    category: "Mentalidade",
    description: "Introdução prática ao pensamento simbólico e à psicologia analítica.",
    readingOrder: 5,
    tags: ["junguiano", "símbolos", "psicologia"],
    status: "pendente_de_midia",
    shortSynopsis: "Símbolos, inconsciente e significado psicológico.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Poder do Mito",
    author: "Joseph Campbell",
    category: "Mentalidade",
    description: "Explora mitos, narrativas e arquétipos como estrutura da experiência humana.",
    readingOrder: 6,
    tags: ["mito", "arquétipos", "narrativa"],
    status: "pendente_de_midia",
    shortSynopsis: "Como os mitos moldam a percepção humana.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Mindset: A Nova Psicologia do Sucesso",
    author: "Carol Dweck",
    category: "Mentalidade",
    description: "Mostra o impacto da mentalidade fixa e da mentalidade de crescimento.",
    readingOrder: 7,
    tags: ["mindset", "crescimento", "psicologia"],
    status: "pendente_de_midia",
    shortSynopsis: "A forma como você pensa altera sua capacidade de evoluir.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Arquétipos e o Inconsciente Coletivo",
    author: "Carl Jung",
    category: "Mentalidade",
    description: "Estudo sobre arquétipos, símbolos e padrões inconscientes universais.",
    readingOrder: 8,
    tags: ["arquétipos", "inconsciente", "psicologia"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura profunda sobre a estrutura psíquica humana.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Coragem de Ser Imperfeito",
    author: "Brené Brown",
    category: "Mentalidade",
    description: "Aborda vulnerabilidade, coragem e aceitação da imperfeição.",
    readingOrder: 9,
    tags: ["vulnerabilidade", "coragem", "autoestima"],
    status: "pendente_de_midia",
    shortSynopsis: "Fortalece autenticidade e aceitação pessoal.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Poder do Subconsciente",
    author: "Joseph Murphy",
    category: "Mentalidade",
    description: "Apresenta crenças e imagens mentais como influência sobre o comportamento.",
    readingOrder: 10,
    tags: ["subconsciente", "crenças", "mente"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura voltada à influência mental e crenças.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Segredo",
    author: "Rhonda Byrne",
    category: "Mentalidade",
    description: "Populariza a ideia de foco mental, intenção e atração de resultados.",
    readingOrder: 11,
    tags: ["intenção", "mentalidade", "foco"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma abordagem sobre mentalidade e atenção dirigida.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Mais Esperto Que o Diabo",
    author: "Napoleon Hill",
    category: "Mentalidade",
    description: "Reflexão sobre medo, disciplina mental e controle das próprias escolhas.",
    readingOrder: 12,
    tags: ["medo", "mentalidade", "disciplina"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura provocativa sobre mente e direção pessoal.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Quem Pensa Enriquece",
    author: "Napoleon Hill",
    category: "Mentalidade",
    description: "Clássico sobre pensamento orientado a objetivos e realização.",
    readingOrder: 13,
    tags: ["riqueza", "mentalidade", "objetivos"],
    status: "pendente_de_midia",
    shortSynopsis: "Mentalidade voltada à construção de prosperidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Ciência de Ficar Rico",
    author: "Wallace D. Wattles",
    category: "Mentalidade",
    description: "Obra clássica sobre visão, foco e criação de riqueza com intenção.",
    readingOrder: 14,
    tags: ["riqueza", "intenção", "mentalidade"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura sobre prosperidade e orientação mental.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Os Códigos do Milhão",
    author: "Pablo Marçal",
    category: "Mentalidade",
    description: "Trata de comportamento, ambição e construção de resultado financeiro.",
    readingOrder: 15,
    tags: ["prosperidade", "mentalidade", "resultado"],
    status: "pendente_de_midia",
    shortSynopsis: "Leitura voltada a mentalidade de expansão.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Angústia e Paz",
    author: "Fulton Sheen",
    category: "Mentalidade",
    description: "Reflexões espirituais sobre sofrimento, serenidade e sentido da vida.",
    readingOrder: 16,
    tags: ["espiritualidade", "paz", "reflexão"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma leitura sobre equilíbrio interior e serenidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Sobre a Vida Feliz (De Vita Beata)",
    author: "Sêneca",
    category: "Mentalidade",
    description: "Reflexões estoicas sobre felicidade, virtude e vida com propósito.",
    readingOrder: 17,
    tags: ["estoicismo", "felicidade", "propósito"],
    status: "pendente_de_midia",
    shortSynopsis: "Felicidade como fruto de virtude e equilíbrio.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Livro da Lei",
    author: "Aleister Crowley",
    category: "Mentalidade",
    description: "Texto central de interpretação simbólica, vontade e filosofia esotérica.",
    readingOrder: 18,
    tags: ["esoterismo", "vontade", "filosofia"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma obra simbólica e intensa sobre vontade e propósito.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Assim Falava Zaratustra",
    author: "Nietzsche",
    category: "Mentalidade",
    description: "Obra filosófica sobre superação, criação de valores e evolução humana.",
    readingOrder: 19,
    tags: ["superação", "filosofia", "valores"],
    status: "pendente_de_midia",
    shortSynopsis: "Um clássico sobre transcendência e criação de sentido.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Confissões",
    author: "Santo Agostinho",
    category: "Mentalidade",
    description: "Narrativa espiritual sobre autoconhecimento, fé e transformação interior.",
    readingOrder: 20,
    tags: ["fé", "reflexão", "transformação"],
    status: "pendente_de_midia",
    shortSynopsis: "Um mergulho profundo em consciência, fé e mudança.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Código da Inteligência",
    author: "Augusto Cury",
    category: "Mentalidade",
    description: "Reflexões sobre emoções, inteligência e qualidade do pensamento.",
    readingOrder: 21,
    tags: ["inteligência", "emoção", "reflexão"],
    status: "pendente_de_midia",
    shortSynopsis: "Leitura sobre inteligência emocional e autoconsciência.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Mágica de Pensar Grande",
    author: "David J. Schwartz",
    category: "Mentalidade",
    description: "Estimula ambição, confiança e visão ampliada de possibilidades.",
    readingOrder: 22,
    tags: ["ambição", "visão", "mentalidade"],
    status: "pendente_de_midia",
    shortSynopsis: "Pensar maior para agir com mais impacto.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },

  // LIDERANÇA
  {
    title: "Boa Estratégia, Má Estratégia",
    author: "Richard Rumelt",
    category: "Liderança",
    description: "Ensina a identificar boas decisões estratégicas e evitar erros comuns.",
    readingOrder: 1,
    tags: ["estratégia", "liderança", "gestão"],
    status: "pendente_de_midia",
    shortSynopsis: "Estratégia prática para decisões mais inteligentes.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Arte da Guerra",
    author: "Sun Tzu",
    category: "Liderança",
    description: "Clássico sobre estratégia, contexto e vantagem competitiva.",
    readingOrder: 2,
    tags: ["estratégia", "guerra", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Uma obra atemporal sobre vantagem e posicionamento.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "As 48 Leis do Poder",
    author: "Robert Greene",
    category: "Liderança",
    description: "Analisa poder, influência, comportamento e relações estratégicas.",
    readingOrder: 3,
    tags: ["poder", "influência", "estratégia"],
    status: "pendente_de_midia",
    shortSynopsis: "Leitura sobre poder, posicionamento e percepção.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Príncipe",
    author: "Nicolau Maquiavel",
    category: "Liderança",
    description: "Clássico sobre liderança, poder político e decisão estratégica.",
    readingOrder: 4,
    tags: ["liderança", "poder", "estratégia"],
    status: "pendente_de_midia",
    shortSynopsis: "Obra clássica sobre liderança e realismo político.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Regra é Não Ter Regras",
    author: "Reed Hastings",
    category: "Liderança",
    description: "Mostra cultura organizacional, liberdade e responsabilidade na gestão.",
    readingOrder: 5,
    tags: ["gestão", "cultura", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Liderança baseada em cultura e autonomia.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Sonho Grande",
    author: "Cristiane Correa",
    category: "Liderança",
    description: "Narrativa sobre visão, execução e expansão empresarial.",
    readingOrder: 6,
    tags: ["empreendedorismo", "liderança", "visão"],
    status: "pendente_de_midia",
    shortSynopsis: "História de crescimento e execução ambiciosa.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Poder dos Inquietos",
    author: "Chris Guillebeau",
    category: "Liderança",
    description: "Incentiva iniciativa, autonomia e construção de projetos próprios.",
    readingOrder: 7,
    tags: ["empreendedorismo", "iniciativa", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Construção de projetos com autonomia e propósito.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Jornada do Empreendedor",
    author: "Casa do Código",
    category: "Liderança",
    description: "Percurso prático sobre desafios e amadurecimento empreendedor.",
    readingOrder: 8,
    tags: ["empreendedorismo", "jornada", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Direcionamento para crescimento e maturidade nos negócios.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Lei do Triunfo",
    author: "Napoleon Hill",
    category: "Liderança",
    description: "Clássico sobre liderança, cooperação e realização de objetivos.",
    readingOrder: 9,
    tags: ["liderança", "sucesso", "realização"],
    status: "pendente_de_midia",
    shortSynopsis: "Princípios clássicos para conquistar resultados.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Comunicação Não Violenta",
    author: "Marshall Rosenberg",
    category: "Liderança",
    description: "Método para comunicação empática, clara e construtiva.",
    readingOrder: 10,
    tags: ["comunicação", "empatia", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Comunicação que fortalece relações e reduz conflitos.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Arte de Dar Feedback",
    author: "Harvard Business Review",
    category: "Liderança",
    description: "Boas práticas para feedback objetivo, útil e de alto impacto.",
    readingOrder: 11,
    tags: ["feedback", "gestão", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Ferramenta prática para liderança e melhoria contínua.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Conversas Cruciais",
    author: "Patterson et al.",
    category: "Liderança",
    description: "Ensina a lidar com diálogos difíceis com clareza e segurança.",
    readingOrder: 12,
    tags: ["comunicação", "conflito", "liderança"],
    status: "pendente_de_midia",
    shortSynopsis: "Estratégias para conversas difíceis e produtivas.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },

  // VENDAS
  {
    title: "As Armas da Persuasão",
    author: "Robert Cialdini",
    category: "Vendas",
    description: "Mostra os princípios psicológicos por trás da persuasão e da influência.",
    readingOrder: 1,
    tags: ["persuasão", "influência", "vendas"],
    status: "pendente_de_midia",
    shortSynopsis: "Base essencial para influenciar com ética e estratégia.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Gatilhos Mentais",
    author: "Gustavo Ferreira",
    category: "Vendas",
    description: "Apresenta estímulos mentais usados para aumentar conversão e atenção.",
    readingOrder: 2,
    tags: ["marketing", "persuasão", "vendas"],
    status: "pendente_de_midia",
    shortSynopsis: "Conceitos práticos para comunicação persuasiva.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Manual de Persuasão do FBI",
    author: "Jack Schafer",
    category: "Vendas",
    description: "Técnicas de leitura comportamental e influência em conversas.",
    readingOrder: 3,
    tags: ["persuasão", "comportamento", "comunicação"],
    status: "pendente_de_midia",
    shortSynopsis: "Técnicas úteis para relacionamento e influência.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Como Convencer Alguém em 90 Segundos",
    author: "Boothman",
    category: "Vendas",
    description: "Estratégias rápidas para causar boa impressão e gerar conexão.",
    readingOrder: 4,
    tags: ["relacionamento", "persuasão", "comunicação"],
    status: "pendente_de_midia",
    shortSynopsis: "Conexão rápida e comunicação de impacto.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Como Fazer Alguém Gostar de Você em 90 Segundos",
    author: "Boothman",
    category: "Vendas",
    description: "Ensina sinais, postura e linguagem para gerar simpatia imediata.",
    readingOrder: 5,
    tags: ["relacionamento", "carisma", "comunicação"],
    status: "pendente_de_midia",
    shortSynopsis: "Construção rápida de rapport e conexão.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Como Fazer Amigos e Influenciar Pessoas",
    author: "Dale Carnegie",
    category: "Vendas",
    description: "Clássico sobre relacionamento, influência e liderança interpessoal.",
    readingOrder: 6,
    tags: ["relacionamento", "influência", "vendas"],
    status: "pendente_de_midia",
    shortSynopsis: "Fundamental para influência e conexão com pessoas.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Retórica",
    author: "Aristóteles",
    category: "Vendas",
    description: "Obra clássica sobre argumentação, persuasão e discurso.",
    readingOrder: 7,
    tags: ["retórica", "persuasão", "comunicação"],
    status: "pendente_de_midia",
    shortSynopsis: "A arte de argumentar com lógica e impacto.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Alcançando Excelência em Vendas",
    author: "Neil Rackham",
    category: "Vendas",
    description: "Método prático para vendas consultivas e melhoria de performance comercial.",
    readingOrder: 8,
    tags: ["vendas", "performance", "negociação"],
    status: "pendente_de_midia",
    shortSynopsis: "Abordagem estratégica para vendas de alto desempenho.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },

  // NEGÓCIOS
  {
    title: "A Psicologia do Dinheiro",
    author: "Morgan Housel",
    category: "Negócios",
    description: "Analisa comportamento, dinheiro e decisões financeiras de forma prática.",
    readingOrder: 1,
    tags: ["finanças", "comportamento", "dinheiro"],
    status: "pendente_de_midia",
    shortSynopsis: "Como a mente influencia a relação com dinheiro.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Pai Rico, Pai Pobre",
    author: "Robert Kiyosaki",
    category: "Negócios",
    description: "Clássico sobre educação financeira, ativos e construção de riqueza.",
    readingOrder: 2,
    tags: ["finanças", "riqueza", "investimento"],
    status: "pendente_de_midia",
    shortSynopsis: "Mudança de mentalidade sobre dinheiro e ativos.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "O Homem Mais Rico da Babilônia",
    author: "George Clason",
    category: "Negócios",
    description: "Princípios financeiros atemporais sobre poupança, investimento e prosperidade.",
    readingOrder: 3,
    tags: ["finanças", "riqueza", "prosperidade"],
    status: "pendente_de_midia",
    shortSynopsis: "Lições clássicas sobre dinheiro e prosperidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Os Segredos da Mente Milionária",
    author: "T. Harv Eker",
    category: "Negócios",
    description: "Explora crenças, hábitos e mentalidade que influenciam a riqueza.",
    readingOrder: 4,
    tags: ["riqueza", "mentalidade", "finanças"],
    status: "pendente_de_midia",
    shortSynopsis: "Crenças financeiras e comportamento de prosperidade.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Freakonomics",
    author: "Levitt & Dubner",
    category: "Negócios",
    description: "Explica comportamentos econômicos e incentivos por uma ótica diferente.",
    readingOrder: 5,
    tags: ["economia", "comportamento", "análise"],
    status: "pendente_de_midia",
    shortSynopsis: "Entenda economia e comportamento com outra lente.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "A Startup Enxuta",
    author: "Eric Ries",
    category: "Negócios",
    description: "Método para criar, testar e validar negócios com eficiência.",
    readingOrder: 6,
    tags: ["startup", "validação", "negócios"],
    status: "pendente_de_midia",
    shortSynopsis: "Base para empreender com aprendizado contínuo.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  },
  {
    title: "Os Códigos do Milhão",
    author: "Pablo Marçal",
    category: "Negócios",
    description: "Estratégias de mentalidade e comportamento voltadas à expansão financeira.",
    readingOrder: 7,
    tags: ["expansão", "dinheiro", "negócios"],
    status: "pendente_de_midia",
    shortSynopsis: "Mentalidade de expansão para negócios e riqueza.",
    coverImageUrl: "",
    pdfUrl: "",
    totalPages: null,
    isPublished: false
  }
];

let seedInProgress = false;

export async function initializeBooksSeed() {
  if (seedInProgress) return;
  
  try {
    seedInProgress = true;
    const booksRef = collection(db, 'library_books');
    const existingSnap = await getDocs(booksRef);
    
    const existingIds = new Set(existingSnap.docs.map(doc => doc.id));
    
    const batch = writeBatch(db);
    let addedCount = 0;
    
    INITIAL_BOOKS.forEach((book) => {
      // Gera ID único estável baseado na categoria e readingOrder
      const safeId = `${book.category.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}-${book.readingOrder}`;
      
      if (!existingIds.has(safeId)) {
        const docRef = doc(booksRef, safeId);
        
        batch.set(docRef, {
          ...book,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        addedCount++;
      }
    });
    
    if (addedCount > 0) {
      console.log(`Inicializando seed de livros: adicionando ${addedCount} novos livros...`);
      await batch.commit();
      console.log('Seed de livros finalizado com sucesso!');
    } else {
      console.log('Todos os livros já estão sincronizados no Firestore.');
    }
  } catch (error) {
    console.error('Erro ao executar o seed de livros:', error);
  } finally {
    seedInProgress = false;
  }
}
