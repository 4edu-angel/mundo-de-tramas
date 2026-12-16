export type BookState =
  | "CLOSED"
  | "OPENING"
  | "OPEN"
  | "DRAGGING"
  | "FLIPPING"
  | "ZOOMED"
  | "NAVIGATING"
  | "CLOSING";

export type PageStatus = "published" | "draft" | "archived";

export type PageKind = "index" | "image" | "colophon";

export type BookCategory =
  | "Livro de Regras"
  | "Grimório"
  | "Bestiário"
  | "Classes"
  | "Magias"
  | "Equipamentos"
  | "Livro do Mestre"
  | "Atlas"
  | "Aventura"
  | "Compêndio";

export interface BookPageData {
  id: string;
  pageNumber: number;
  title: string;
  chapter: string;
  section?: string;
  imagePath: string | null;
  description: string;
  keywords: string[];
  displayOrder: number;
  status: PageStatus;
  ruleVersion: string;
  kind: PageKind;
  transcription: string;
}

export interface BookTheme {
  deepBlack: string;
  agedGold: string;
  darkBronze: string;
  parchment: string;
  imperialRed: string;
  leatherColor: string;
  pageEdgeColor: string;
  metalColor?: string;
}

export interface BookManifest {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category?: BookCategory;
  edition: string;
  ruleVersion: string;
  coverImage: string;
  spineTitle: string;
  description: string;
  status: "available" | "planned";
  isBuiltIn?: boolean;
  createdAt?: number;
  theme: BookTheme;
  pages: BookPageData[];
}

export interface SpreadPair {
  spreadIndex: number;
  leftPage: BookPageData | null;
  rightPage: BookPageData | null;
}

export interface PhysicalSheet {
  sheetIndex: number;
  frontPage: BookPageData;
  backPage: BookPageData;
}

export interface BookGeometryMetrics {
  coverWidth: number;
  coverHeight: number;
  coverThickness: number;
  pageWidth: number;
  pageHeight: number;
  pageThickness: number;
  blockThickness: number;
  spineWidth: number;
  totalPublishedPages: number;
  totalSpreads: number;
  turnableSheetsCount: number;
}

export type BookmarkColor = "red" | "gold";

export interface BookmarkItem {
  id: string;
  bookId: string;
  pageNumber: number;
  title: string;
  chapter: string;
  color: BookmarkColor;
  createdAt: number;
}

export interface PageNoteItem {
  id: string;
  bookId: string;
  pageNumber: number;
  content: string;
  updatedAt: number;
}

export interface ReaderPreferences {
  bookId: string;
  lastPageNumber: number;
  audioEnabled: boolean;
  reducedMotionOverride: boolean;
  focusedReadingDefault: boolean;
  updatedAt: number;
}

export type PerformanceTier = "high" | "medium" | "low";

export type LayoutMode = "desktop" | "tablet-landscape" | "tablet-portrait" | "mobile";

export type DragDirection = "forward" | "backward";

export interface ActiveDrag {
  sheetIndex: number;
  direction: DragDirection;
  progress: number;
  dragY: number;
  velocity: number;
  pointerId: number | null;
}

export interface SearchResultItem {
  page: BookPageData;
  score: number;
  snippet: string;
  matchedTerms: string[];
}

export interface BindingPreset {
  id: string;
  name: string;
  leatherColor: string;
  metalColor: string;
  imperialRed: string;
  darkBronze: string;
  parchment: string;
  pageEdgeColor: string;
}
