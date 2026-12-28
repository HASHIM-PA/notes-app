export const PAGE_WIDTH = 1240;
export const PAGE_HEIGHT = 1754;

export type Base = {
  id: string;
  changedAt: number; // ms, set by the device making the change
  deleted: boolean;
};

export type Folder = Base & {
  name: string;
  parentId: string | null;
};

export type Notebook = Base & {
  title: string;
  folderId: string | null;
};

export type PaperStyle = 'plain' | 'ruled' | 'grid';

export type Page = Base & {
  notebookId: string;
  position: number;
  paper: PaperStyle;
};

export type PenTool =
  | 'fountain'
  | 'ball'
  | 'fineliner'
  | 'pencil'
  | 'highlighter';

export type PenSettings = {
  stability: number; // 0 to 100
  tip: number; // 0 to 100
  sensitivity: number; // 0 to 100
  concentration: number; // 0 to 100 (ink opacity)
};

export type StrokePoint = [x: number, y: number, pressure: number];

export type StrokeItem = Base & {
  pageId: string;
  kind: 'stroke';
  tool: PenTool;
  color: string;
  size: number;
  settings: PenSettings;
  points: StrokePoint[];
};

export type TextItem = Base & {
  pageId: string;
  kind: 'text';
  x: number;
  y: number;
  width: number;
  text: string;
  size: number;
  color: string;
};

export type Item = StrokeItem | TextItem;

export type LocalRecord<T extends Base> = T & {
  dirty: 0 | 1;
};
