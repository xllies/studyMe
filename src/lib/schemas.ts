import { z } from 'zod'

const SliderConfig = z.object({
  id: z.string(),
  label: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number().optional().default(1),
  defaultValue: z.number(),
  unit: z.string().optional(),
})

const OutputConfig = z.object({
  id: z.string(),
  label: z.string(),
  formula: z.string(),
  unit: z.string().optional(),
  color: z.enum(['accent', 'concept', 'connect', 'success', 'danger']).optional(),
})

const SliderFormulaWidget = z.object({
  type: z.literal('slider-formula'),
  config: z.object({
    sliders: z.array(SliderConfig).min(1),
    outputs: z.array(OutputConfig).min(1),
    readoutTemplate: z.string().optional(),
  }),
})

const PointConfig = z.object({
  x: z.number(),
  y: z.number(),
  label: z.string().optional(),
  draggable: z.boolean().optional(),
  color: z.enum(['accent', 'concept', 'connect']).optional(),
})

const LineConfig = z.object({
  slope: z.number(),
  yIntercept: z.number(),
  color: z.enum(['concept', 'connect', 'accent']),
  label: z.string().optional(),
  adjustable: z.boolean().optional(),
})

const XYGraphWidget = z.object({
  type: z.literal('xy-graph'),
  config: z.object({
    xRange: z.tuple([z.number(), z.number()]),
    yRange: z.tuple([z.number(), z.number()]),
    xLabel: z.string().optional(),
    yLabel: z.string().optional(),
    lines: z.array(LineConfig).optional(),
    points: z.array(PointConfig).optional(),
    showIntersection: z.boolean().optional(),
  }),
})

const DistributionChartWidget = z.object({
  type: z.literal('distribution-chart'),
  config: z.object({
    distribution: z.enum(['uniform', 'normal', 'custom']),
    params: z.record(z.number()),
    defaultQ: z.number(),
    showAreas: z.boolean().optional().default(true),
    labels: z.object({
      left: z.string().optional(),
      right: z.string().optional(),
    }).optional(),
  }),
})

const GridCellAction = z.enum([
  'highlight-row',
  'highlight-col',
  'highlight-row-col',
  'highlight-region',
  'show-value',
])

const InteractiveGridWidget = z.object({
  type: z.literal('interactive-grid'),
  config: z.object({
    rows: z.number().min(1).max(12),
    cols: z.number().min(1).max(12),
    data: z.array(z.array(z.union([z.string(), z.number()]))),
    headers: z.object({
      rows: z.array(z.string()).optional(),
      cols: z.array(z.string()).optional(),
    }).optional(),
    onCellClick: GridCellAction,
    regionSize: z.tuple([z.number(), z.number()]).optional(),
    readoutTemplate: z.string().optional(),
  }),
})

const HotspotConfig = z.object({
  id: z.string(),
  label: z.string(),
  x: z.number(),
  y: z.number(),
  description: z.string(),
})

const LabeledDiagramWidget = z.object({
  type: z.literal('labeled-diagram'),
  config: z.object({
    svg: z.string(),
    hotspots: z.array(HotspotConfig),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
})

const AnnotationConfig = z.object({
  startIndex: z.number(),
  endIndex: z.number(),
  label: z.string(),
  color: z.enum(['accent', 'concept', 'connect', 'success', 'danger']),
  explanation: z.string(),
})

const AnnotationTextWidget = z.object({
  type: z.literal('annotation-text'),
  config: z.object({
    text: z.string(),
    annotations: z.array(AnnotationConfig),
  }),
})

const ToggleState = z.object({
  label: z.string(),
  data: z.record(z.string()),
  description: z.string(),
})

const ComparisonToggleWidget = z.object({
  type: z.literal('comparison-toggle'),
  config: z.object({
    stateA: ToggleState,
    stateB: ToggleState,
    highlightDifferences: z.boolean().optional().default(true),
  }),
})

const FlashcardItem = z.object({
  front: z.string(),
  back: z.string(),
})

const FlashcardWidget = z.object({
  type: z.literal('flashcard'),
  config: z.object({
    cards: z.array(FlashcardItem).min(2),
  }),
})

const ProcessStep = z.object({
  title: z.string(),
  description: z.string(),
  highlight: z.string().optional(),
})

const ProcessFlowWidget = z.object({
  type: z.literal('process-flow'),
  config: z.object({
    steps: z.array(ProcessStep).min(2),
    loop: z.boolean().optional().default(false),
  }),
})

const RevealStep = z.object({
  content: z.string(),
  explanation: z.string().optional(),
})

const RevealStepsWidget = z.object({
  type: z.literal('reveal-steps'),
  config: z.object({
    title: z.string(),
    steps: z.array(RevealStep).min(2),
  }),
})

const DragItem = z.object({
  id: z.string(),
  label: z.string(),
  correctBucket: z.string(),
})

const DragSortWidget = z.object({
  type: z.literal('drag-sort'),
  config: z.object({
    buckets: z.array(z.object({
      id: z.string(),
      label: z.string(),
      color: z.enum(['accent', 'concept', 'connect', 'success']),
    })).min(2),
    items: z.array(DragItem).min(2),
  }),
})

const CustomSVGWidget = z.object({
  type: z.literal('custom-svg'),
  config: z.object({
    svg: z.string(),
    script: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
})

export const WidgetConfig = z.discriminatedUnion('type', [
  SliderFormulaWidget,
  XYGraphWidget,
  DistributionChartWidget,
  InteractiveGridWidget,
  LabeledDiagramWidget,
  AnnotationTextWidget,
  ComparisonToggleWidget,
  FlashcardWidget,
  ProcessFlowWidget,
  RevealStepsWidget,
  DragSortWidget,
  CustomSVGWidget,
])

const ConnectionTile = z.object({
  icon: z.string(),
  name: z.string(),
  description: z.string(),
})

const Callout = z.object({
  label: z.string(),
  text: z.string(),
})

const TextParagraph = z.object({
  text: z.string(),
})

// LENIENT: widget optional, paragraphs flexible, accepts more shapes
const Section = z.object({
  type: z.enum(['concept', 'connection']),
  heading: z.string(),
  paragraphs: z.array(TextParagraph).min(1),
  callout: Callout.optional().nullable(),
  widget: WidgetConfig.optional().nullable(),
  connectionTiles: z.array(ConnectionTile).optional().nullable(),
})

// LENIENT: accept 1-3 sections (was strictly 2)
const Chapter = z.object({
  number: z.number(),
  title: z.string(),
  titleAccent: z.string(),
  lede: z.string(),
  sections: z.array(Section).min(1).max(4),
})

const WorkedExampleStep = z.object({
  content: z.string(),
  explanation: z.string().optional().default(''),
})

const WorkedExample = z.object({
  questionNumber: z.number(),
  questionText: z.string(),
  topic: z.string().optional().default(''),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
  approach: z.string().optional().default(''),
  steps: z.array(WorkedExampleStep).min(1),
  finalAnswer: z.string(),
  commonMistakes: z.array(z.string()).optional().nullable(),
  widget: WidgetConfig.optional().nullable(),
})

const ExamPrepChapter = z.object({
  title: z.string(),
  titleAccent: z.string().optional().default(''),
  lede: z.string().optional().default(''),
  examples: z.array(WorkedExample).min(1),
})

export const KlearSession = z.object({
  title: z.string(),
  subtitle: z.string().optional().default(''),
  source: z.string().optional().default('Your documents'),
  interestTags: z.array(z.string()).optional().default([]),
  chapters: z.array(Chapter).min(1),
  examPrep: ExamPrepChapter.optional().nullable(),
})

export type KlearSessionType = z.infer<typeof KlearSession>
