import dynamic from 'next/dynamic'
import type { WidgetConfig } from '@/lib/types'

const SliderFormula = dynamic(() => import('./SliderFormula'), { ssr: false })
const XYGraph = dynamic(() => import('./XYGraph'), { ssr: false })
const DistributionChart = dynamic(() => import('./DistributionChart'), { ssr: false })
const InteractiveGrid = dynamic(() => import('./InteractiveGrid'), { ssr: false })
const LabeledDiagram = dynamic(() => import('./LabeledDiagram'), { ssr: false })
const AnnotationText = dynamic(() => import('./AnnotationText'), { ssr: false })
const ComparisonToggle = dynamic(() => import('./ComparisonToggle'), { ssr: false })
const Flashcard = dynamic(() => import('./Flashcard'), { ssr: false })
const ProcessFlow = dynamic(() => import('./ProcessFlow'), { ssr: false })
const RevealSteps = dynamic(() => import('./RevealSteps'), { ssr: false })
const DragSort = dynamic(() => import('./DragSort'), { ssr: false })
const CustomSVG = dynamic(() => import('./CustomSVG'), { ssr: false })

export default function WidgetRouter({ widget }: { widget: WidgetConfig }) {
  switch (widget.type) {
    case 'slider-formula':
      return <SliderFormula config={widget.config} />
    case 'xy-graph':
      return <XYGraph config={widget.config} />
    case 'distribution-chart':
      return <DistributionChart config={widget.config} />
    case 'interactive-grid':
      return <InteractiveGrid config={widget.config} />
    case 'labeled-diagram':
      return <LabeledDiagram config={widget.config} />
    case 'annotation-text':
      return <AnnotationText config={widget.config} />
    case 'comparison-toggle':
      return <ComparisonToggle config={widget.config} />
    case 'flashcard':
      return <Flashcard config={widget.config} />
    case 'process-flow':
      return <ProcessFlow config={widget.config} />
    case 'reveal-steps':
      return <RevealSteps config={widget.config} />
    case 'drag-sort':
      return <DragSort config={widget.config} />
    case 'custom-svg':
      return <CustomSVG config={widget.config} />
    default:
      return null
  }
}
