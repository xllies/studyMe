'use client'

import { useRef, useEffect, useState } from 'react'
import Panel from '@/components/ui/Panel'
import type { CustomSVGWidget } from '@/lib/types'

export default function CustomSVG({ config }: { config: CustomSVGWidget['config'] }) {
  const { svg, script, width = 400, height = 300 } = config
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [readout, setReadout] = useState<string>()

  const srcdoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { display:flex; align-items:center; justify-content:center; min-height:100vh; background:transparent; }
  svg { max-width:100%; height:auto; }
</style>
</head>
<body>
${svg}
${script ? `<script>
try {
  (function() {
    function send(msg) { window.parent.postMessage({ type:'klear-readout', value: String(msg) }, '*'); }
    ${script}
  })();
} catch(e) { console.error(e); }
</script>` : ''}
</body>
</html>`

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.data?.type === 'klear-readout') setReadout(String(e.data.value))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <Panel label="Visualization" readout={readout}>
      <div className="relative rounded-[var(--radius-sm)] overflow-hidden border border-[var(--border)]">
        <iframe
          ref={iframeRef}
          srcDoc={srcdoc}
          sandbox="allow-scripts"
          style={{ width: '100%', height: Math.min(height, 400), border: 'none', display: 'block' }}
          title="Custom visualization"
        />
      </div>
    </Panel>
  )
}
