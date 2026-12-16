export type Lang = 'ru' | 'en';
export type TabId = 'summary' | 'suspects' | 'evidence' | 'glossary' | 'dossier';

export interface SeasonQuote {
  author: string;
  date: string;
  text: string;
}

export interface SeasonItem {
  id: number;
  title: string;
  period: string;
  stamp: string;
  summary: string;
  quotes: SeasonQuote[];
}

export interface GameItem {
  name: string;
  tag: string;
  desc: string;
}

export interface HotTopicItem {
  title: string;
  desc: string;
}

export type SuspectCategory =
  | 'politician'
  | 'opinion'
  | 'larper'
  | 'newcomer'
  | 'talent'
  | 'admin'
  | 'night'
  | 'fumbler'
  | 'regular';

export interface SuspectItem {
  name: string;
  aliases?: string;
  category: SuspectCategory;
  stamp: string;
  dossier: string;
  quote?: string;
}

export interface FlipFlopItem {
  name: string;
  before_date: string;
  before_quote: string;
  after_date: string;
  after_quote: string;
  verdict: string;
}

export interface BeefItem {
  title: string;
  date: string;
  sides?: string;
  story: string;
  outcome: string;
}

export interface GraveyardItem {
  idea: string;
  stamp: string;
  desc: string;
}

export interface TopPostItem {
  rank: number;
  reactions: number;
  date: string;
  author: string;
  desc: string;
  url: string;
}

export interface MemesSection {
  summary: string;
  top_posts: TopPostItem[];
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export interface QuoteItem {
  rank: number;
  reactions?: number;
  date: string;
  author: string;
  text: string;
}

export interface ServerBriefingItem {
  title: string;
  date: string;
  desc: string;
}

export interface CrossoverItem {
  title: string;
  date: string;
  story: string;
}

export interface ContentData {
  meta: {
    chat_msgs: number;
    prikoly_posts: number;
    peak_day: string;
  };
  ru: {
    intro?: string;
    peak_days?: string[];
    top_active?: string[];
    seasons: SeasonItem[];
    games: GameItem[];
    hot_topics: HotTopicItem[];
    suspects: SuspectItem[];
    flip_flops: FlipFlopItem[];
    beefs: BeefItem[];
    graveyard: GraveyardItem[];
    memes: MemesSection;
    glossary: GlossaryItem[];
    quotes: QuoteItem[];
  };
  en: {
    server_briefing: ServerBriefingItem[];
    seasons: SeasonItem[];
    suspects: SuspectItem[];
    crossovers: CrossoverItem[];
    flip_flops: FlipFlopItem[];
    beefs: BeefItem[];
    graveyard: GraveyardItem[];
    quotes: QuoteItem[];
  };
}
