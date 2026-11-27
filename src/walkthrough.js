import { AREAS, getArea } from './tourAreas.js'

const EYE = 1.6
const T = 0.1 // wall thickness

/* First-person walkthrough of the yacht's interiors (three.js).
   Rooms are modelled in code from basic shapes, like the exterior in yacht.js. */
export function mountWalkthrough(wrap, { onView }) {
  const find = name => wrap.querySelector(`[data-walk="${name}"]`)
  const canvas = find('canvas')
  const loading = find('loading')
  const labels = find('labels')
  const hint = find('hint')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const events = new AbortController()
  const listen = (element, type, callback) => element.addEventListener(type, callback, { signal: events.signal })
  const dispose = []
  const timers = []
  let started = false
  let engine = null
  let pendingArea = AREAS[0].id

  function showFallback(err) {
    if (err) console.warn('3D walkthrough unavailable:', err)
    loading.classList.add('hidden')
    find('fallback').classList.remove('hidden')
    wrap.classList.add('failed')
  }
  function webglOK() {
    try {
      const test = document.createElement('canvas')
      return !!(window.WebGLRenderingContext && (test.getContext('webgl2') || test.getContext('webgl')))
    } catch {
      return false
    }
  }
  function boot() {
    if (started) return
    started = true
    if (!webglOK()) return showFallback('WebGL not supported')
    const loadTimer = setTimeout(() => showFallback('Timed out loading three.js'), 20000)
    timers.push(loadTimer)
    Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js')]).then(([THREE, { RoomEnvironment }]) => {
      clearTimeout(loadTimer)
      if (events.signal.aborted || wrap.classList.contains('failed')) return
      try {
        engine = start(THREE, RoomEnvironment)
      } catch (e) {
        showFallback(e)
      }
    }).catch(e => {
      clearTimeout(loadTimer)
      if (!events.signal.aborted) showFallback(e)
    })
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        io.disconnect()
        boot()
      }
    }, { rootMargin: '300px' })
    io.observe(wrap)
    dispose.push(() => io.disconnect())
  } else boot()

  function start(THREE, RoomEnvironment) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0xd5e6ee, 120, 700)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const studio = new RoomEnvironment()
    const environment = pmrem.fromScene(studio, 0.04)
    studio.dispose()
    pmrem.dispose()
    scene.environment = environment.texture

    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 1500)
    camera.rotation.order = 'YXZ'

    /* ---------- materials ---------- */
    const std = (color, roughness = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra })
    const glow = (color, intensity = 1.6) => std(color, 0.4, { emissive: color, emissiveIntensity: intensity })
    const M = {
      wall: std(0xf1ece2, 0.9), ceiling: std(0xfaf8f3, 0.95), white: std(0xf8f6f1, 0.45), stone: std(0xd9d3c7, 0.6),
      teak: std(0xa87a4a, 0.7), wood: std(0x5b3d27, 0.55), carpet: std(0x1f4a43, 1), navy: std(0x14213d, 0.9),
      linen: std(0xe8e2d6, 0.95), cushion: std(0xece6da, 0.9), sage: std(0x7d9a8c, 0.95), sand: std(0xcbb894, 0.95),
      brass: std(0xc9a54c, 0.25, { metalness: 0.9 }), steel: std(0xdfe5ec, 0.2, { metalness: 1 }),
      dark: std(0x2a3038, 0.5, { metalness: 0.3 }), leaf: std(0x3f7a52, 0.9, { flatShading: true }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0xcfe6ee, roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
      water: new THREE.MeshPhysicalMaterial({ color: 0x38c5d6, roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 1 }),
      warm: glow(0xffd9a0), screen: glow(0x4fd1c5, 1.2), strip: glow(0xffe7c2, 2.2),
      marker: new THREE.MeshBasicMaterial({ color: 0xd0e6db, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }),
    }
    const seeThrough = new Set([M.glass, M.water, M.marker])

    /* ---------- sky, sea, light (shared by every area) ---------- */
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#3f86c2') }, horizon: { value: new THREE.Color('#dcebf1') } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 top; uniform vec3 horizon; varying vec3 vP;
        void main(){
          gl_FragColor = vec4(mix(horizon, top, pow(smoothstep(0.0, 0.7, max(vP.y, 0.0)), 0.6)), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }))
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), std(0x1f6f8b, 0.25, { metalness: 0.2 }))
    sea.rotation.x = -Math.PI / 2
    sea.position.y = -9
    scene.add(sky, sea)
    const islandGeo = new THREE.IcosahedronGeometry(1, 1)
    const islandMat = std(0x5f8f72, 1, { flatShading: true })
    ;[[-180, -420, 60, 26], [90, -520, 95, 34], [260, -380, 45, 18], [-360, -300, 70, 22]].forEach(([x, z, size, height]) => {
      const island = new THREE.Mesh(islandGeo, islandMat)
      island.position.set(x, -9, z)
      island.scale.set(size, height, size * 0.7)
      scene.add(island)
    })
    scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x8a7a66, 0.9))
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.6)
    sun.position.set(-7, 10, -13)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 })
    sun.shadow.bias = -0.0006
    scene.add(sun)

    /* ---------- building kit: `g` is the group being filled; y is always the base of a part ---------- */
    let g = null
    const mesh = (geometry, material, x, y, z) => {
      const m = new THREE.Mesh(geometry, material)
      m.position.set(x, y, z)
      m.castShadow = !seeThrough.has(material)
      m.receiveShadow = true
      g.add(m)
      return m
    }
    const box = (w, h, d, material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z)
    const cyl = (r, h, material, x = 0, y = 0, z = 0, segments = 28) => mesh(new THREE.CylinderGeometry(r, r, h, segments), material, x, y + h / 2, z)
    const ball = (r, material, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 14), material, x, y, z)
    const lamp = (x, y, z, intensity = 7, color = 0xffd9a8) => {
      const light = new THREE.PointLight(color, intensity, 9, 2)
      light.position.set(x, y, z)
      g.add(light)
    }
    // Places a piece of furniture: its local +z is the side people face it from.
    const place = (x, z, turn, build) => {
      const parent = g
      g = new THREE.Group()
      g.position.set(x, 0, z)
      g.rotation.y = turn
      parent.add(g)
      build()
      g = parent
    }

    function shell({ w, d, h, floor, wall = M.wall, ceiling = true, N, S, W, E }) {
      box(w, T, d, floor, 0, -T, 0)
      if (ceiling) box(w, T, d, M.ceiling, 0, h, 0)
      const segment = (side, a, b, y0, y1, material) => {
        if (b - a < 0.02 || y1 - y0 < 0.02) return
        if (side === 'N' || side === 'S') box(b - a, y1 - y0, T, material, (a + b) / 2, y0, side === 'N' ? -d / 2 : d / 2)
        else box(T, y1 - y0, b - a, material, side === 'W' ? -w / 2 : w / 2, y0, (a + b) / 2)
      }
      Object.entries({ N, S, W, E }).forEach(([side, spec]) => {
        const half = (side === 'N' || side === 'S' ? w : d) / 2
        if (spec === 'none') return
        if (!spec) return segment(side, -half, half, 0, h, wall)
        const { a, b, bottom = 0, top = h - 0.25, glass = true } = spec
        segment(side, -half, a, 0, h, wall)
        segment(side, b, half, 0, h, wall)
        segment(side, a, b, 0, bottom, wall)
        segment(side, a, b, top, h, wall)
        if (glass) segment(side, a, b, bottom, top, M.glass)
      })
    }
    // Open-air strip beyond the north wall, with a glass rail.
    function terrace(w, d, depth, h) {
      const z = -d / 2 - depth / 2
      box(w, T, depth, M.teak, 0, -T, z)
      box(w, 1, 0.03, M.glass, 0, 0, -d / 2 - depth)
      box(w, 0.04, 0.07, M.steel, 0, 1, -d / 2 - depth)
      box(0.06, h, depth, M.white, -w / 2, 0, z)
      box(0.06, h, depth, M.white, w / 2, 0, z)
    }
    const rail = (length, x, z, alongX) => {
      box(alongX ? length : 0.03, 1.05, alongX ? 0.03 : length, M.glass, x, 0, z)
      box(alongX ? length : 0.07, 0.04, alongX ? 0.07 : length, M.steel, x, 1.05, z)
    }

    const bed = (w = 1.6, throwMat = M.sage) => {
      box(w, 0.3, 2, M.wood)
      box(w - 0.06, 0.22, 1.94, M.linen, 0, 0.3)
      box(w, 0.07, 1.15, throwMat, 0, 0.52, 0.4)
      box(w * 0.4, 0.14, 0.4, M.white, -w / 4, 0.52, -0.7)
      box(w * 0.4, 0.14, 0.4, M.white, w / 4, 0.52, -0.7)
      box(w + 0.2, 1.15, 0.1, M.sand, 0, 0, -1.05)
    }
    const nightstand = (x, z, lit = true) => {
      box(0.45, 0.5, 0.4, M.wood, x, 0, z)
      cyl(0.03, 0.22, M.brass, x, 0.5, z, 10)
      cyl(0.12, 0.17, M.warm, x, 0.72, z, 16)
      if (lit) lamp(x, 1.05, z, 4)
    }
    const sofa = (w = 2, material = M.cushion) => {
      box(w, 0.42, 0.85, material)
      box(w, 0.42, 0.2, material, 0, 0.42, -0.33)
      box(0.18, 0.2, 0.85, material, -w / 2 + 0.09, 0.42)
      box(0.18, 0.2, 0.85, material, w / 2 - 0.09, 0.42)
    }
    const chair = (material = M.cushion) => {
      cyl(0.04, 0.44, M.dark, 0, 0, 0, 8)
      box(0.46, 0.06, 0.46, material, 0, 0.44)
      box(0.46, 0.48, 0.06, material, 0, 0.5, -0.2)
    }
    const roundTable = (r = 0.6, h = 0.75, top = M.wood) => {
      cyl(0.06, h, M.dark, 0, 0, 0, 10)
      cyl(r * 0.45, 0.03, M.dark)
      cyl(r, 0.04, top, 0, h)
    }
    const lowTable = (w, d, x, z, h = 0.38) => {
      box(w, 0.05, d, M.wood, x, h, z)
      box(w - 0.2, h, d - 0.2, M.dark, x, 0, z)
    }
    const stool = (x, z) => {
      cyl(0.03, 0.72, M.steel, x, 0, z, 8)
      cyl(0.19, 0.06, M.navy, x, 0.72, z, 18)
    }
    const lounger = (material = M.cushion) => {
      box(0.66, 0.28, 1.9, M.white)
      box(0.6, 0.08, 1.25, material, 0, 0.28, 0.3)
      const back = box(0.6, 0.08, 0.72, material, 0, 0.5, -0.62)
      back.rotation.x = 0.6
    }
    const plant = (x, z, size = 1) => {
      cyl(0.2 * size, 0.38 * size, M.white, x, 0, z, 14)
      const leaves = mesh(new THREE.IcosahedronGeometry(0.42 * size, 0), M.leaf, x, 0.85 * size, z)
      leaves.scale.y = 1.35
    }
    const pendant = (x, z, h, lit = true) => {
      cyl(0.008, 0.6, M.dark, x, h - 0.6, z, 6)
      ball(0.13, M.warm, x, h - 0.7, z)
      if (lit) lamp(x, h - 0.85, z, 9)
    }
    const door = (x, z) => {
      box(0.9, 2.05, 0.05, M.wood, x, 0, z)
      ball(0.035, M.brass, x + 0.33, 1, z - 0.05)
    }
    const diningSet = (x, z) => place(x, z, 0, () => {
      roundTable(0.6, 0.75, M.white)
      cyl(0.03, 0.1, M.warm, 0, 0.79, 0, 8)
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI / 4 + i * Math.PI / 2
        place(Math.cos(angle), Math.sin(angle), Math.atan2(-Math.cos(angle), -Math.sin(angle)), () => chair(M.sand))
      }
    })
    const cabinBasics = (w, d, doorX) => {
      door(doorX, d / 2 - 0.08)
      box(0.6, 2.1, 1.3, M.wood, w / 2 - 0.35, 0, d / 2 - 0.75)
      box(0.02, 1.2, 0.03, M.brass, w / 2 - 0.66, 0.5, d / 2 - 0.75)
    }

    /* ---------- the nine areas ---------- */
    const BUILD = {
      interior() {
        shell({ w: 3.6, d: 4.8, h: 2.4, floor: M.carpet })
        place(0, -1.3, 0, () => bed())
        nightstand(-1.15, -2.1)
        nightstand(1.15, -2.1)
        box(1.8, 0.05, 0.04, M.strip, 0, 1.3, -2.33)
        box(1.1, 0.6, 0.03, M.sage, 0, 1.5, -2.34)
        box(0.5, 0.04, 1.2, M.wood, -1.5, 0.74, 0.9)
        box(0.42, 0.74, 0.06, M.wood, -1.5, 0, 0.36)
        box(0.42, 0.74, 0.06, M.wood, -1.5, 0, 1.44)
        box(0.03, 0.8, 0.6, M.steel, -1.74, 1.05, 0.9)
        place(-1, 0.9, -Math.PI / 2, () => chair())
        box(1.8, 0.02, 1.2, M.sand, 0, 0, 0.6)
        cabinBasics(3.6, 4.8, -0.9)
        lamp(0, 2.15, 0.6, 8)
      },
      ocean() {
        shell({ w: 3.8, d: 5, h: 2.4, floor: M.carpet, N: { a: -1.2, b: 1.2, bottom: 0.8, top: 2 } })
        place(-0.8, -0.3, Math.PI / 2, () => bed())
        nightstand(-1.6, -1.4)
        nightstand(-1.6, 0.8, false)
        place(1.15, -1.7, -Math.PI / 4, () => sofa(0.9, M.sage))
        place(0.35, -2.05, 0, () => roundTable(0.28, 0.5))
        box(0.5, 0.04, 1.1, M.wood, 1.6, 0.74, 0.4)
        box(0.42, 0.74, 0.06, M.wood, 1.6, 0, -0.1)
        place(1.15, 0.4, Math.PI / 2, () => chair())
        cabinBasics(3.8, 5, -0.9)
        lamp(0.4, 2.15, 0.8, 8)
      },
      balcony() {
        shell({ w: 4, d: 5.2, h: 2.4, floor: M.carpet, N: { a: -1.6, b: 1.6, top: 2.2, glass: false } })
        box(1.4, 2.2, 0.03, M.glass, 0.9, 0, -2.6)
        terrace(4, 5.2, 1.6, 2.4)
        place(0.6, -3.4, Math.PI, () => chair(M.sand))
        place(1.5, -3.4, Math.PI, () => chair(M.sand))
        place(1.05, -3.85, 0, () => roundTable(0.25, 0.5, M.teak))
        place(0.9, -0.2, -Math.PI / 2, () => bed())
        nightstand(1.7, -1.3)
        nightstand(1.7, 0.9, false)
        place(-1.55, -0.9, Math.PI / 2, () => sofa(1.4, M.sage))
        box(1.6, 0.02, 1.4, M.sand, -0.6, 0, -0.9)
        cabinBasics(4, 5.2, -0.6)
        lamp(-0.4, 2.15, 0.6, 8)
      },
      suite() {
        shell({ w: 7.5, d: 6.4, h: 2.7, floor: M.carpet, N: { a: -3.2, b: 3.2, top: 2.4, glass: false } })
        box(2, 2.4, 0.03, M.glass, -2.2, 0, -3.2)
        box(2, 2.4, 0.03, M.glass, 2.2, 0, -3.2)
        terrace(7.5, 6.4, 2, 2.7)
        place(-2.2, -4.2, Math.PI, () => lounger())
        place(2.2, -4.2, Math.PI, () => lounger())
        place(0, -4.7, 0, () => roundTable(0.3, 0.5, M.teak))
        place(2.6, 0.2, -Math.PI / 2, () => bed(1.9, M.navy))
        nightstand(3.45, -1.05)
        nightstand(3.45, 1.45)
        box(0.05, 0.9, 2.2, M.strip, 3.68, 1.25, 0.2)
        box(3.2, 0.02, 2.6, M.sand, -1.9, 0, -0.6)
        place(-3.2, -0.6, Math.PI / 2, () => sofa(2.3))
        lowTable(1.2, 0.7, -1.9, -0.6)
        place(-1.9, 1.05, Math.PI, () => sofa(0.9, M.sage))
        place(-1.9, -2.25, 0, () => sofa(0.9, M.sage))
        box(2, 0.9, 0.45, M.wood, -2.2, 0, 2.9)
        cyl(0.12, 0.3, M.warm, -2.9, 0.9, 2.9, 16)
        door(0.2, 3.12)
        box(0.6, 2.3, 1.3, M.wood, 3.4, 0, 2.5)
        plant(-3.3, 2.6)
        plant(0.9, -2.7, 0.9)
        pendant(-1.9, -0.6, 2.7)
        lamp(2, 2.4, 0.2, 8)
        lamp(-2.9, 1.6, 2.6, 4)
      },
      pool() {
        shell({ w: 12, d: 18, h: 3, floor: M.teak, ceiling: false, N: 'none', S: 'none', W: 'none', E: 'none' })
        rail(18, -6, 0, false)
        rail(18, 6, 0, false)
        rail(12, 0, -9, true)
        box(12, 3.2, 0.2, M.white, 0, 0, 9.1)
        door(4.6, 8.97)
        // raised pool
        box(4.8, 0.45, 0.25, M.white, 0, 0, -6.1)
        box(4.8, 0.45, 0.25, M.white, 0, 0, 2.1)
        box(0.25, 0.45, 8, M.white, -2.28, 0, -2)
        box(0.25, 0.45, 8, M.white, 2.28, 0, -2)
        const surface = box(4.3, 0.04, 7.95, M.water, 0, 0.34, -2)
        surface.userData.bob = 0.36
        ;[-5, -3, -1, 1].forEach(z => {
          place(-4.3, z, Math.PI / 2, () => lounger())
          place(4.3, z, -Math.PI / 2, () => lounger())
        })
        ;[[-4.9, -2], [4.9, -2]].forEach(([x, z]) => {
          cyl(0.03, 2.3, M.steel, x, 0, z, 8)
          mesh(new THREE.ConeGeometry(1.4, 0.45, 8), M.linen, x, 2.5, z)
        })
        // pool bar
        box(4, 1.05, 0.6, M.wood, 0, 0, 6.5)
        box(4.2, 0.05, 0.8, M.teak, 0, 1.05, 6.5)
        ;[-1.5, -0.5, 0.5, 1.5].forEach(x => stool(x, 5.85))
        box(4, 1.8, 0.35, M.white, 0, 0, 8.6)
        box(3.8, 0.04, 0.03, M.strip, 0, 1.4, 8.4)
        ;[-1.4, -0.8, -0.2, 0.4, 1, 1.5].forEach((x, i) => cyl(0.04, 0.26, [M.sage, M.brass, M.water][i % 3], x, 1.82, 8.6, 10))
        box(5, 0.12, 3.4, M.white, 0, 2.6, 7.2)
        ;[[-2.4, 5.6], [2.4, 5.6]].forEach(([x, z]) => cyl(0.05, 2.6, M.steel, x, 0, z, 8))
        plant(-5.3, 8.3, 1.3)
        plant(-5.3, -8.3, 1.1)
        plant(5.3, -8.3, 1.1)
      },
      dining() {
        const windows = { a: -5, b: 5, bottom: 0.9, top: 2.5 }
        shell({ w: 11, d: 12, h: 3, floor: M.carpet, W: windows, E: windows, S: { a: -1, b: 1, top: 2.3, glass: false } })
        ;[-3.6, 3.6].forEach(x => [-3.4, 0, 3.4].forEach(z => diningSet(x, z)))
        diningSet(0, -1.2)
        diningSet(0, 2.2)
        box(6, 0.95, 0.7, M.wood, 0, 0, -5.45)
        box(6.2, 0.05, 0.8, M.white, 0, 0.95, -5.45)
        ;[-2.2, -0.8, 0.8, 2.2].forEach(x => {
          const cloche = mesh(new THREE.SphereGeometry(0.26, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.steel, x, 1, -5.45)
          cloche.castShadow = true
        })
        box(5.6, 0.05, 0.04, M.strip, 0, 2.2, -5.9)
        box(0.5, 1.1, 0.4, M.wood, 1.7, 0, 5.2)
        pendant(-3.6, 0, 3)
        pendant(3.6, 0, 3)
        pendant(0, -1.2, 3)
        pendant(0, 2.2, 3, false)
        plant(-5, 5.4, 1.2)
        plant(5, 5.4, 1.2)
      },
      bridge() {
        const side = { a: -2, b: 1, bottom: 1, top: 2.2 }
        shell({ w: 8, d: 5, h: 2.5, floor: M.navy, N: { a: -3.7, b: 3.7, bottom: 1, top: 2.2 }, W: side, E: side })
        box(6.6, 0.95, 0.9, M.dark, 0, 0, -1.95)
        ;[-2.4, -1.2, 0, 1.2, 2.4].forEach(x => {
          const display = box(0.95, 0.5, 0.04, M.screen, x, 0.98, -2.05)
          display.rotation.x = -0.55
        })
        const wheel = mesh(new THREE.TorusGeometry(0.26, 0.03, 10, 28), M.wood, 0, 1.2, -1.42)
        wheel.userData.spin = true
        cyl(0.04, 0.3, M.brass, 0, 0.95, -1.45, 10)
        ;[-0.95, 0.95].forEach(x => place(x, -0.7, Math.PI, () => {
          cyl(0.06, 0.55, M.steel, 0, 0, 0, 10)
          box(0.55, 0.1, 0.55, M.dark, 0, 0.55)
          box(0.55, 0.75, 0.1, M.dark, 0, 0.6, -0.25)
        }))
        box(1.2, 0.9, 1.5, M.wood, -3, 0, 1.2)
        box(0.9, 0.01, 1.2, M.linen, -3, 0.9, 1.2)
        place(2.4, 1.95, Math.PI, () => sofa(2.2, M.sand))
        door(0, 2.42)
        lamp(0, 2.2, 0.6, 6, 0xdff3ff)
        lamp(-3, 1.8, 1.2, 3)
      },
      lounge() {
        shell({ w: 10, d: 8, h: 2.7, floor: M.carpet, N: { a: -4.6, b: 4.6, bottom: 0.5, top: 2.4 }, W: { a: -3, b: 3, bottom: 0.5, top: 2.4 }, S: { a: 0.6, b: 2.2, top: 2.2, glass: false } })
        box(0.7, 1.05, 4.4, M.wood, 3.2, 0, 0)
        box(0.9, 0.05, 4.6, M.brass, 3.2, 1.05, 0)
        ;[-1.5, -0.5, 0.5, 1.5].forEach(z => stool(2.5, z))
        box(0.35, 2.1, 4.4, M.dark, 4.75, 0, 0)
        box(0.03, 0.04, 4.2, M.strip, 4.55, 1.55, 0)
        ;[-1.8, -1.3, -0.8, -0.3, 0.2, 0.7, 1.2, 1.7].forEach((z, i) => cyl(0.045, 0.28, [M.brass, M.sage, M.warm, M.steel][i % 4], 4.5, 1.6, z, 10))
        box(3.6, 0.02, 3, M.sand, -2.5, 0, -2.3)
        place(-2.5, -1.3, Math.PI, () => sofa(2.3))
        lowTable(1.2, 0.7, -2.5, -2.5)
        place(-4.1, -2.5, Math.PI / 2, () => sofa(0.9, M.sage))
        place(-0.9, -2.5, -Math.PI / 2, () => sofa(0.9, M.sage))
        ;[[-3.2, 1.9], [-0.8, 2.4]].forEach(([x, z]) => place(x, z, 0, () => {
          roundTable(0.4, 0.7)
          place(-0.75, 0, Math.PI / 2, () => chair(M.sage))
          place(0.75, 0, -Math.PI / 2, () => chair(M.sage))
        }))
        pendant(-2.5, -2.5, 2.7)
        pendant(2.5, 0, 2.7)
        pendant(-2, 2.2, 2.7, false)
        plant(-4.5, 3.5, 1.2)
        plant(4.4, -3.5, 1.1)
      },
      spa() {
        shell({ w: 8, d: 7, h: 2.6, floor: M.stone, N: { a: -3.6, b: 3.6, bottom: 0.6, top: 2.3 } })
        cyl(1.3, 0.5, M.white, -2.2, 0, -1.7, 36)
        const surface = cyl(1.14, 0.04, M.water, -2.2, 0.47, -1.7, 36)
        surface.userData.bob = 0.49
        ;[1.5, 3.1].forEach(x => {
          box(0.6, 0.68, 1.6, M.wood, x, 0, -1.5)
          box(0.75, 0.12, 1.95, M.linen, x, 0.68, -1.5)
          const towel = cyl(0.09, 0.5, M.white, x, 0.8, -2.2, 12)
          towel.rotation.z = Math.PI / 2
        })
        for (let i = 0; i < 9; i++) box(0.05, 1.9, 0.1, M.teak, 2.3, 0, -2.5 + i * 0.25)
        place(-2.7, 2, Math.PI, () => lounger(M.sage))
        place(-1.5, 2, Math.PI, () => lounger(M.sage))
        box(1.8, 1, 0.6, M.teak, 2.6, 0, 2.6)
        box(1.9, 0.04, 0.7, M.white, 2.6, 1, 2.6)
        box(0.35, 1.8, 2, M.wood, 3.75, 0, 0.6)
        ;[0.5, 1, 1.5].forEach(y => box(0.3, 0.14, 0.5, M.white, 3.72, y, 0.6))
        ;[[-3.5, -0.2], [-0.8, -2.9], [0.4, -0.9]].forEach(([x, z]) => cyl(0.05, 0.12, M.warm, x, 0, z, 10))
        door(0.2, 3.42)
        plant(-3.5, -3, 1.2)
        plant(3.5, -3, 1.1)
        plant(-3.6, 3, 1)
        lamp(-2.2, 2.2, -1.7, 6)
        lamp(2.3, 2.2, -1, 6)
        lamp(1.5, 2.2, 2.4, 5)
      },
    }

    /* ---------- state ---------- */
    let area = null
    let group = null
    let viewId = null
    let spots = []
    let animated = []
    let yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0
    let move = null
    const ringGeo = new THREE.RingGeometry(0.2, 0.3, 32)
    ringGeo.rotateX(-Math.PI / 2)
    const facing = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]))
    const shortest = angle => Math.atan2(Math.sin(angle), Math.cos(angle))

    function clearArea() {
      if (!group) return
      scene.remove(group)
      group.traverse(object => {
        if (object.geometry && object.geometry !== ringGeo) object.geometry.dispose()
      })
      labels.replaceChildren()
      group = null
    }

    function buildArea(id) {
      clearArea()
      area = getArea(id)
      group = g = new THREE.Group()
      BUILD[id]()
      animated = []
      group.traverse(object => {
        if (object.userData.bob || object.userData.spin) animated.push(object)
      })
      spots = area.views.map((view, index) => {
        const ring = new THREE.Mesh(ringGeo, M.marker)
        ring.position.set(view.p[0], 0.02, view.p[1])
        group.add(ring)
        const button = document.createElement('button')
        button.type = 'button'
        button.tabIndex = -1
        button.className = 'hotspot walk-spot'
        button.innerHTML = '<span class="dot"></span><span class="txt"></span>'
        button.lastChild.textContent = view.label
        button.setAttribute('aria-label', `Walk to ${view.label}`)
        button.addEventListener('click', () => goTo(view.id))
        labels.appendChild(button)
        return { view, index, ring, button, at: new THREE.Vector3(view.p[0], 0.25, view.p[1]) }
      })
      scene.add(group)
      g = null
      goTo(area.views[0].id, true)
    }

    function goTo(id, instant = false) {
      const view = area.views.find(item => item.id === id)
      if (!view) return
      viewId = id
      const target = new THREE.Vector3(view.p[0], EYE, view.p[1])
      const heading = facing(view.p, view.look)
      pitchGoal = 0
      if (instant || reduce) {
        camera.position.copy(target)
        yaw = yawGoal = heading
        if (instant) pitch = 0
        move = null
      } else {
        yawGoal = yaw + shortest(heading - yaw)
        const distance = camera.position.distanceTo(target)
        move = { from: camera.position.clone(), to: target, t: 0, duration: THREE.MathUtils.clamp(distance * 0.42, 0.6, 1.9), steps: distance / 0.75 }
      }
      spots.forEach(spot => { spot.ring.visible = spot.view.id !== id })
      onView(id)
    }

    let wanted = pendingArea
    function setArea(id) {
      wanted = id
      if (reduce) return buildArea(id)
      wrap.classList.add('switching')
      timers.push(setTimeout(() => {
        if (area.id !== wanted) buildArea(wanted)
        wrap.classList.remove('switching')
      }, 280))
    }

    /* ---------- look controls ---------- */
    let drag = null
    const touched = () => hint.classList.add('gone')
    listen(canvas, 'pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
      wrap.classList.add('grabbing')
      touched()
    })
    listen(canvas, 'pointermove', e => {
      if (!drag) return
      yawGoal += (e.clientX - drag.x) * 0.005
      pitchGoal = THREE.MathUtils.clamp(pitchGoal + (e.clientY - drag.y) * 0.004, -1.1, 1.1)
      drag = { x: e.clientX, y: e.clientY }
    })
    const release = () => {
      drag = null
      wrap.classList.remove('grabbing')
    }
    listen(canvas, 'pointerup', release)
    listen(canvas, 'pointercancel', release)
    listen(canvas, 'keydown', e => {
      const digit = Number(e.key)
      if (e.key === 'ArrowLeft') yawGoal += 0.25
      else if (e.key === 'ArrowRight') yawGoal -= 0.25
      else if (e.key === 'ArrowUp') pitchGoal = Math.min(1.1, pitchGoal + 0.15)
      else if (e.key === 'ArrowDown') pitchGoal = Math.max(-1.1, pitchGoal - 0.15)
      else if (e.key === '0' || e.key === 'Home') goTo(area.views[0].id)
      else if (digit >= 1 && digit <= area.views.length) goTo(area.views[digit - 1].id)
      else return
      e.preventDefault()
      touched()
    })
    listen(find('reset'), 'click', () => goTo(area.views[0].id))
    listen(find('full'), 'click', () => {
      const frame = wrap.closest('.walk') || wrap
      if (document.fullscreenElement) document.exitFullscreen()
      else if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {})
    })

    /* ---------- resize & visibility ---------- */
    let width = 1, height = 1
    function resize() {
      const rect = wrap.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.fov = width < 600 ? 82 : 68
      camera.updateProjectionMatrix()
    }
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(wrap)
    resize()
    let onScreen = true
    const visibilityObserver = new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting })
    visibilityObserver.observe(wrap)

    /* ---------- loop ---------- */
    const clock = new THREE.Clock()
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const projected = new THREE.Vector3()
    let first = true
    buildArea(pendingArea)
    renderer.setAnimationLoop(() => {
      if (!first && (!onScreen || document.hidden || wrap.offsetParent === null)) {
        clock.getDelta()
        return
      }
      const dt = Math.min(clock.getDelta(), 0.05)
      const time = clock.elapsedTime
      if (move) {
        move.t = Math.min(1, move.t + dt / move.duration)
        camera.position.lerpVectors(move.from, move.to, ease(move.t))
        camera.position.y += Math.abs(Math.sin(move.t * Math.PI * move.steps)) * 0.025
        if (move.t >= 1) move = null
      }
      const follow = Math.min(1, dt * 9)
      yaw += (yawGoal - yaw) * follow
      pitch += (pitchGoal - pitch) * follow
      camera.rotation.set(pitch, yaw, 0)
      if (!reduce) animated.forEach(object => {
        if (object.userData.bob) object.position.y = object.userData.bob + Math.sin(time * 1.4) * 0.012
        if (object.userData.spin) object.rotation.z = Math.sin(time * 0.5) * 0.35
      })
      M.marker.opacity = reduce ? 0.75 : 0.55 + Math.sin(time * 3) * 0.25
      renderer.render(scene, camera)
      spots.forEach(spot => {
        projected.copy(spot.at).project(camera)
        const visible = spot.view.id !== viewId && projected.z < 1 && Math.abs(projected.x) < 0.96 && Math.abs(projected.y) < 0.96
        spot.button.style.transform = `translate(${(projected.x * 0.5 + 0.5) * width}px, ${(-projected.y * 0.5 + 0.5) * height}px)`
        spot.button.classList.toggle('off', !visible)
      })
      if (first) {
        first = false
        loading.classList.add('done')
        timers.push(setTimeout(() => loading.classList.add('hidden'), 600))
        wrap.dataset.ready = 'true'
      }
    })

    dispose.push(() => {
      renderer.setAnimationLoop(null)
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      clearArea()
      scene.traverse(object => object.geometry?.dispose())
      Object.values(M).forEach(material => material.dispose())
      sky.material.dispose()
      islandMat.dispose()
      sea.material.dispose()
      ringGeo.dispose()
      environment.dispose()
      renderer.dispose()
    })
    return { setArea, goTo }
  }

  return {
    setArea(id) {
      pendingArea = id
      engine?.setArea(id)
    },
    goTo(id) {
      engine?.goTo(id)
    },
    dispose() {
      events.abort()
      timers.forEach(clearTimeout)
      dispose.reverse().forEach(cleanup => cleanup())
    },
  }
}
