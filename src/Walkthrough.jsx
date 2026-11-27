import { memo, useEffect, useRef, useState } from 'react'
import { CABINS, fmt } from './domain.js'
import { AREAS, getArea } from './tourAreas.js'
import { Icon } from './ui.jsx'
import { mountWalkthrough } from './walkthrough.js'

const GROUPS = [...new Set(AREAS.map(area => area.group))]

function describe(area) {
  const cabin = CABINS.find(item => item.id === area.cabinId)
  return cabin ? `${cabin.desc} ${fmt(cabin.rate).replace('.00', '')} per guest, per night.` : area.blurb
}

export default memo(function Walkthrough() {
  const [areaId, setAreaId] = useState(AREAS[0].id)
  const [viewId, setViewId] = useState(AREAS[0].views[0].id)
  const viewer = useRef(null)
  const engine = useRef(null)
  const area = getArea(areaId)

  useEffect(() => {
    engine.current = mountWalkthrough(viewer.current, { onView: setViewId })
    return () => engine.current.dispose()
  }, [])

  function chooseArea(id) {
    setAreaId(id)
    setViewId(getArea(id).views[0].id)
    engine.current.setArea(id)
  }

  return (
    <div className="walk" id="walkthrough">
      <div className="walk-head reveal">
        <h3>Step inside</h3>
        <p>Illustrative layouts. Drag to look around, then pick a spot to walk to.</p>
      </div>
      <div className="walk-areas" role="group" aria-label="Choose an area">
        {GROUPS.map(group => (
          <div key={group} className="walk-group">
            <span>{group}</span>
            {AREAS.filter(item => item.group === group).map(item => (
              <button key={item.id} type="button" aria-pressed={item.id === areaId} onClick={() => chooseArea(item.id)}>{item.name}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="viewer walk-viewer" ref={viewer}>
        <canvas data-walk="canvas" tabIndex="0" role="img"
          aria-label={`3D walkthrough of the ${area.name}. Drag or use the arrow keys to look around. Press 1 to ${area.views.length} to walk to a spot, or 0 to return to the start.`}></canvas>
        <div className="viewer-labels" data-walk="labels" aria-hidden="true"></div>
        <div className="walk-fade" aria-hidden="true"></div>
        <div className="viewer-loading" data-walk="loading" role="status">
          <div className="compass"><div className="ring"></div><div className="ring two"></div><div className="core"><Icon name="footprints" /></div></div>
          <p>Loading walkthrough…</p>
          <div className="loader-bar indeterminate"><span></span></div>
        </div>
        <div className="viewer-hint" data-walk="hint"><Icon name="move" /> Drag to look · Tap a marker to walk</div>
        <div className="viewer-controls" role="toolbar" aria-label="Walkthrough controls">
          <button type="button" data-walk="reset" aria-label="Return to the start" title="Return to the start"><Icon name="rotate-ccw" /></button>
          <button type="button" data-walk="full" aria-label="Full screen" title="Full screen"><Icon name="maximize" /></button>
        </div>
        <div className="viewer-fallback hidden" data-walk="fallback">
          <span className="empty-ic"><Icon name="alert-triangle" /></span>
          <h4>The walkthrough couldn’t load</h4>
          <p>Check your connection and refresh in a WebGL-enabled browser.</p>
        </div>
      </div>
      <div className="walk-info">
        <div aria-live="polite"><strong>{area.name}</strong><p>{describe(area)}</p></div>
        <div className="walk-views" role="group" aria-label="Walk to">
          {area.views.map(view => (
            <button key={view.id} type="button" aria-pressed={view.id === viewId} onClick={() => engine.current.goTo(view.id)}>{view.label}</button>
          ))}
        </div>
      </div>
    </div>
  )
})
