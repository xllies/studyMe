export type DocumentType = 'lecture' | 'test' | 'example'
export type ThemeName = 'clean' | 'futuristic' | 'playful' | 'focus'

export interface UploadedFile {
  id: string
  file: File
  name: string
  size: number
  type: DocumentType
  pageCount?: number
}

export interface SliderConfig {
  id: string
  label: string
  min: number
  max: number
  step?: number
  defaultValue: number
  unit?: string
}

export interface OutputConfig {
  id: string
  label: string
  formula: string
  unit?: string
  color?: 'accent' | 'concept' | 'connect' | 'success' | 'danger'
}

export interface SliderFormulaWidget {
  type: 'slider-formula'
  config: {
    sliders: SliderConfig[]
    outputs: OutputConfig[]
    readoutTemplate?: string
  }
}

export interface PointConfig {
  x: number
  y: number
  label?: string
  draggable?: boolean
  color?: 'accent' | 'concept' | 'connect'
}

export interface LineConfig {
  slope: number
  yIntercept: number
  color: 'concept' | 'connect' | 'accent'
  label?: string
  adjustable?: boolean
}

export interface XYGraphWidget {
  type: 'xy-graph'
  config: {
    xRange: [number, number]
    yRange: [number, number]
    xLabel?: string
    yLabel?: string
    lines?: LineConfig[]
    points?: PointConfig[]
    showIntersection?: boolean
  }
}

export interface DistributionChartWidget {
  type: 'distribution-chart'
  config: {
    distribution: 'uniform' | 'normal' | 'custom'
    params: Record<string, number>
    defaultQ: number
    showAreas?: boolean
    labels?: { left?: string; right?: string }
  }
}

export type GridCellAction =
  | 'highlight-row'
  | 'highlight-col'
  | 'highlight-row-col'
  | 'highlight-region'
  | 'show-value'

export interface InteractiveGridWidget {
  type: 'interactive-grid'
  config: {
    rows: number
    cols: number
    data: (string | number)[][]
    headers?: { rows?: string[]; cols?: string[] }
    onCellClick: GridCellAction
    regionSize?: [number, number]
    readoutTemplate?: string
  }
}

export interface HotspotConfig {
  id: string
  label: string
  x: number
  y: number
  description: string
}

export interface LabeledDiagramWidget {
  type: 'labeled-diagram'
  config: {
    svg: string
    hotspots: HotspotConfig[]
    width?: number
    height?: number
  }
}

export interface AnnotationConfig {
  startIndex: number
  endIndex: number
  label: string
  color: 'accent' | 'concept' | 'connect' | 'success' | 'danger'
  explanation: string
}

export interface AnnotationTextWidget {
  type: 'annotation-text'
  config: {
    text: string
    annotations: AnnotationConfig[]
  }
}

export interface ToggleState {
  label: string
  data: Record<string, string>
  description: string
}

export interface ComparisonToggleWidget {
  type: 'comparison-toggle'
  config: {
    stateA: ToggleState
    stateB: ToggleState
    highlightDifferences?: boolean
  }
}

export interface FlashcardItem {
  front: string
  back: string
}

export interface FlashcardWidget {
  type: 'flashcard'
  config: {
    cards: FlashcardItem[]
  }
}

export interface ProcessStep {
  title: string
  description: string
  highlight?: string
}

export interface ProcessFlowWidget {
  type: 'process-flow'
  config: {
    steps: ProcessStep[]
    loop?: boolean
  }
}

export interface RevealStep {
  content: string
  explanation?: string
}

export interface RevealStepsWidget {
  type: 'reveal-steps'
  config: {
    title: string
    steps: RevealStep[]
  }
}

export interface DragItem {
  id: string
  label: string
  correctBucket: string
}

export interface DragSortWidget {
  type: 'drag-sort'
  config: {
    buckets: { id: string; label: string; color: 'accent' | 'concept' | 'connect' | 'success' }[]
    items: DragItem[]
  }
}

export interface CustomSVGWidget {
  type: 'custom-svg'
  config: {
    svg: string
    script?: string
    width?: number
    height?: number
  }
}

export type WidgetConfig =
  | SliderFormulaWidget
  | XYGraphWidget
  | DistributionChartWidget
  | InteractiveGridWidget
  | LabeledDiagramWidget
  | AnnotationTextWidget
  | ComparisonToggleWidget
  | FlashcardWidget
  | ProcessFlowWidget
  | RevealStepsWidget
  | DragSortWidget
  | CustomSVGWidget

export interface ConnectionTile {
  icon: string
  name: string
  description: string
}

export interface Callout {
  label: string
  text: string
}

export interface TextParagraph {
  text: string
}

export interface Section {
  type: 'concept' | 'connection'
  heading: string
  paragraphs: TextParagraph[]
  callout?: Callout | null
  widget?: WidgetConfig | null
  connectionTiles?: ConnectionTile[] | null
}

export interface Chapter {
  number: number
  title: string
  titleAccent: string
  lede: string
  sections: Section[]
}

export interface WorkedExampleStep {
  content: string
  explanation: string
}

export interface WorkedExample {
  questionNumber: number
  questionText: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
  approach: string
  steps: WorkedExampleStep[]
  finalAnswer: string
  commonMistakes?: string[] | null
  widget?: WidgetConfig | null
}

export interface ExamPrepChapter {
  title: string
  titleAccent: string
  lede: string
  examples: WorkedExample[]
}

export interface KlearSession {
  title: string
  subtitle: string
  source: string
  interestTags: string[]
  chapters: Chapter[]
  examPrep?: ExamPrepChapter | null
}

export interface DocumentInput {
  filename: string
  type: DocumentType
  text: string
}
