import type { CSSProperties } from 'react'

interface Props {
  onHome: () => void
  onStory: () => void
  onApsAndUniversities: () => void
  onTvet: () => void
  onExplore: () => void
  onSearch: () => void
  onGetStarted: () => void
  onStartPlanning: () => void
  onWatchVideo: () => void
  onChooseOptions: () => void
  onCompareChoices: () => void
  onPrepareToApply: () => void
  onOpenPlanner: () => void
}

interface HotspotProps {
  label: string
  title?: string
  bounds: { x: number; y: number; width: number; height: number }
  onClick: () => void
}

const IMAGE_WIDTH = 1536
const IMAGE_HEIGHT = 1024

function Hotspot({ label, title, bounds, onClick }: HotspotProps) {
  const style: CSSProperties = {
    left: `${(bounds.x / IMAGE_WIDTH) * 100}%`,
    top: `${(bounds.y / IMAGE_HEIGHT) * 100}%`,
    width: `${(bounds.width / IMAGE_WIDTH) * 100}%`,
    height: `${(bounds.height / IMAGE_HEIGHT) * 100}%`,
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={title ?? label}
      onClick={onClick}
      style={style}
      className="absolute z-10 min-h-11 min-w-11 cursor-pointer rounded-xl bg-transparent p-0 outline-none pointer-events-auto focus-visible:ring-4 focus-visible:ring-cyan-300"
    />
  )
}

/**
 * The approved reference is displayed as the exact original PNG.
 * Transparent, accessible hit areas make the pictured navigation and actions
 * work without cropping, recolouring, redrawing or otherwise changing it.
 */
export default function ApprovedLanding(props: Props) {
  const navigationHotspots: HotspotProps[] = [
    { label: 'BOKAMOSO home', bounds: { x: 42, y: 18, width: 292, height: 70 }, onClick: props.onHome },
    { label: 'Home', bounds: { x: 411, y: 18, width: 125, height: 70 }, onClick: props.onHome },
    { label: 'Our story', bounds: { x: 540, y: 18, width: 126, height: 70 }, onClick: props.onStory },
    { label: 'APS & universities', bounds: { x: 669, y: 18, width: 166, height: 70 }, onClick: props.onApsAndUniversities },
    { label: 'TVET Colleges', bounds: { x: 838, y: 18, width: 138, height: 70 }, onClick: props.onTvet },
    { label: 'Explore options', bounds: { x: 979, y: 18, width: 169, height: 70 }, onClick: props.onExplore },
    { label: 'Search BOKAMOSO', bounds: { x: 1262, y: 18, width: 60, height: 70 }, onClick: props.onSearch },
    { label: 'Get Started', bounds: { x: 1341, y: 17, width: 156, height: 69 }, onClick: props.onGetStarted },
    { label: 'My plan', title: 'Open Planner', bounds: { x: 84, y: 868, width: 228, height: 62 }, onClick: props.onOpenPlanner },
  ]

  const actionHotspots: HotspotProps[] = [
    { label: 'Start Planning', bounds: { x: 64, y: 484, width: 242, height: 72 }, onClick: props.onStartPlanning },
    { label: 'Watch Video — learn how BOKAMOSO works', bounds: { x: 326, y: 484, width: 208, height: 72 }, onClick: props.onWatchVideo },
    { label: 'Choose Options', bounds: { x: 85, y: 715, width: 410, height: 126 }, onClick: props.onChooseOptions },
    { label: 'Compare Choices', bounds: { x: 578, y: 715, width: 440, height: 126 }, onClick: props.onCompareChoices },
    { label: 'Prepare to Apply', bounds: { x: 1078, y: 715, width: 398, height: 126 }, onClick: props.onPrepareToApply },
  ]

  return (
    <section aria-label="BOKAMOSO home" className="bg-[#1d3470]">
      <div className="relative mx-auto w-full max-w-[1536px]">
        <img
          src="/images/bokamoso-approved-homepage.png"
          alt="BOKAMOSO homepage: Your Future Starts Here, with the original mountain and ascending route artwork, Start Planning and Watch Video buttons, and a three-step Planning Journey panel."
          width={IMAGE_WIDTH}
          height={IMAGE_HEIGHT}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="block h-auto w-full select-none"
        />
        <nav aria-label="Main navigation" className="pointer-events-none absolute inset-0 z-10">
          {navigationHotspots.map((hotspot) => <Hotspot key={hotspot.label} {...hotspot} />)}
        </nav>
        {actionHotspots.map((hotspot) => <Hotspot key={hotspot.label} {...hotspot} />)}
      </div>
    </section>
  )
}
