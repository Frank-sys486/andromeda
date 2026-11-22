import { memo, useEffect, useRef } from 'react'
import { mountYacht } from './yacht.js'

export default memo(function YachtViewer() {
  const viewer = useRef(null)
  useEffect(() => mountYacht(viewer.current), [])
  return (
    <div className="viewer reveal zoom" id="viewer" ref={viewer}>
      <canvas id="yachtCanvas" tabIndex="0" role="img"
        aria-label="Interactive 3D model of the Andromeda yacht. Drag or use the arrow keys to rotate, scroll, pinch, or press plus and minus to zoom, and press 0 to reset."></canvas>
      <div className="viewer-labels" id="viewerLabels" aria-hidden="true"></div>

      <div className="viewer-loading" id="viewerLoading" role="status">
        <div className="compass"><div className="ring"></div><div className="ring two"></div><div className="core"><svg className="icon" aria-hidden="true"><use href="#i-ship"/></svg></div></div>
        <p>Preparing the 3D yacht…</p>
        <div className="loader-bar indeterminate"><span></span></div>
      </div>

      <div className="viewer-hint" id="viewerHint"><svg className="icon" aria-hidden="true"><use href="#i-move"/></svg> Drag to rotate · Scroll or pinch to zoom</div>

      <div className="viewer-controls" role="toolbar" aria-label="3D viewer controls">
        <button type="button" id="vZoomIn" aria-label="Zoom in" title="Zoom in"><svg className="icon" aria-hidden="true"><use href="#i-zoom-in"/></svg></button>
        <button type="button" id="vZoomOut" aria-label="Zoom out" title="Zoom out"><svg className="icon" aria-hidden="true"><use href="#i-zoom-out"/></svg></button>
        <span className="sep"></span>
        <button type="button" id="vAuto" aria-pressed="true" aria-label="Pause auto-rotate" title="Pause auto-rotate"><svg className="icon" aria-hidden="true"><use href="#i-pause"/></svg></button>
        <button type="button" id="vLabels" aria-pressed="true" aria-label="Show or hide labels" title="Show or hide labels"><svg className="icon" aria-hidden="true"><use href="#i-tag"/></svg></button>
        <button type="button" id="vReset" aria-label="Reset view" title="Reset view"><svg className="icon" aria-hidden="true"><use href="#i-rotate-ccw"/></svg></button>
        <button type="button" id="vFull" aria-label="Full screen" title="Full screen"><svg className="icon" aria-hidden="true"><use href="#i-maximize"/></svg></button>
      </div>

      <div className="viewer-badge"><svg className="icon" aria-hidden="true"><use href="#i-box"/></svg> Interactive 3D · The Andromeda</div>

      <div className="viewer-fallback hidden" id="viewerFallback">
        <span className="empty-ic"><svg className="icon" aria-hidden="true"><use href="#i-alert-triangle"/></svg></span>
        <h4>The 3D tour couldn’t load</h4>
        <p>It needs an internet connection and a browser that supports WebGL. Check your connection and refresh the page.</p>
      </div>
    </div>
  )
})
