import type { CSSProperties } from 'react'

interface Props {
  onHome: () => void
  onStory: () => void
  onApsAndUniversities: () => void
  onTvet: () => void
  onExplore: () => void
  onSearch: () => void
  onGuide: () => void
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
 * Desktop keeps the approved reference image pixel-for-pixel.
 * On phones, the same visual identity is presented in a purpose-built layout
 * with real text, accessible controls and touch-sized navigation.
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
    <>
      <section aria-label="BOKAMOSO home" className="approved-home-desktop bg-[#1d3470]">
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

      <section className="approved-home-mobile" aria-label="BOKAMOSO mobile home">
        <header className="approved-home-mobile__header">
          <button type="button" className="approved-home-mobile__brand" onClick={props.onHome} aria-label="BOKAMOSO home">
            BOKA<span>MOSO</span>
          </button>
          <button type="button" className="approved-home-mobile__guide" onClick={props.onSearch}>Find a career <span aria-hidden="true">↗</span></button>
        </header>

        <nav className="approved-home-mobile__nav" aria-label="Main navigation">
          <button type="button" aria-current="page" onClick={props.onHome}>Home</button>
          <button type="button" onClick={props.onStory}>Our story</button>
          <button type="button" onClick={props.onApsAndUniversities}>APS &amp; universities</button>
          <button type="button" onClick={props.onTvet}>TVET</button>
          <button type="button" onClick={props.onExplore}>Explore options</button>
          <button type="button" onClick={props.onOpenPlanner}>My plan</button>
          <button type="button" onClick={props.onGuide}>Guide</button>
        </nav>

        <div className="approved-home-mobile__hero">
          <div className="approved-home-mobile__artwork" aria-hidden="true">
            <img
              src="/images/bokamoso-approved-homepage.png"
              alt=""
              width={IMAGE_WIDTH}
              height={IMAGE_HEIGHT}
              fetchPriority="high"
              decoding="async"
              draggable={false}
            />
          </div>
          <div className="approved-home-mobile__hero-content">
            <p className="approved-home-mobile__eyebrow"><span /> YOUR FUTURE, YOUR DIRECTION</p>
            <h1>BOKA<span>MOSO</span></h1>
            <h2>Your future starts here.</h2>
            <p className="approved-home-mobile__description">
              Explore university courses, TVET routes and careers. Understand your options and make a plan for what comes after matric.
            </p>
            <div className="approved-home-mobile__actions">
              <button type="button" className="approved-home-mobile__primary" onClick={props.onStartPlanning}>
                Start planning <span aria-hidden="true">↗</span>
              </button>
              <button type="button" className="approved-home-mobile__secondary" onClick={props.onWatchVideo}>
                Discover the BOKAMOSO story
              </button>
            </div>
            <p className="approved-home-mobile__note">Clear guidance. More than one path forward.</p>
          </div>
        </div>

        <div className="approved-home-mobile__stats" aria-label="BOKAMOSO coverage">
          <div><strong>26</strong><span>public universities</span></div>
          <div><strong>50</strong><span>public TVET colleges</span></div>
          <div><strong>46</strong><span>career profiles</span></div>
        </div>

        <div className="approved-home-mobile__journey">
          <div className="approved-home-mobile__section-heading">
            <p>YOUR NEXT STEP</p>
            <h2>Choose where to begin.</h2>
            <span>Everything you need, in one place.</span>
          </div>
          <div className="approved-home-mobile__cards">
            <button type="button" className="approved-home-mobile__card" onClick={props.onApsAndUniversities}>
              <span className="approved-home-mobile__card-icon">01</span>
              <span className="approved-home-mobile__card-copy"><strong>Check your APS</strong><small>Enter your marks and compare university options.</small></span>
              <span className="approved-home-mobile__arrow" aria-hidden="true">↗</span>
            </button>
            <button type="button" className="approved-home-mobile__card" onClick={props.onExplore}>
              <span className="approved-home-mobile__card-icon">02</span>
              <span className="approved-home-mobile__card-copy"><strong>Explore careers &amp; TVET</strong><small>Discover different routes that match your interests.</small></span>
              <span className="approved-home-mobile__arrow" aria-hidden="true">↗</span>
            </button>
            <button type="button" className="approved-home-mobile__card" onClick={props.onOpenPlanner}>
              <span className="approved-home-mobile__card-icon">03</span>
              <span className="approved-home-mobile__card-copy"><strong>Build your plan</strong><small>Save options and organise your next steps.</small></span>
              <span className="approved-home-mobile__arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
