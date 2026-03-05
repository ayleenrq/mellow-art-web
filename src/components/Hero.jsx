import { useEffect, useRef, useCallback, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ArtCanvas from './ArtCanvas'
import art1 from '../assets/asset-mellowart-1.png'
import art2 from '../assets/asset-mellowart-2.png'
import art3 from '../assets/asset-mellowart-3.png'

gsap.registerPlugin(ScrollTrigger)

/* ── art images for the stacked card deck ── */
const artImages = [
    { src: art1, alt: 'Mellow Art Piece 1' },
    { src: art2, alt: 'Mellow Art Piece 2' },
    { src: art3, alt: 'Mellow Art Piece 3' },
    { src: art1, alt: 'Mellow Art Piece 1 repeat' },
    { src: art2, alt: 'Mellow Art Piece 2 repeat' },
    { src: art3, alt: 'Mellow Art Piece 3 repeat' },
]

const STACK_POSITIONS = [
    { x: 0, y: 0, rotation: 0, scale: 1.00, zIndex: 6 },
    { x: 16, y: 12, rotation: 6, scale: 0.96, zIndex: 5 },
    { x: -14, y: 20, rotation: -7, scale: 0.92, zIndex: 4 },
    { x: 22, y: 32, rotation: 9, scale: 0.88, zIndex: 3 },
    { x: -18, y: 40, rotation: -11, scale: 0.84, zIndex: 2 },
    { x: 14, y: 50, rotation: 5, scale: 0.80, zIndex: 1 },
]

export default function Hero() {
    const heroRef = useRef(null)
    const collageRef = useRef(null)
    const canvasWrapRef = useRef(null)
    const mouseRawRef = useRef({ x: 0, y: 0 })
    const mouseSmRef = useRef({ x: 0, y: 0 })
    const rafRef = useRef(null)
    const cardOrderRef = useRef([...Array(artImages.length).keys()])
    const [activeIndex, setActiveIndex] = useState(0)
    const isAnimating = useRef(false)

    const handleMouseMove = useCallback((e) => {
        mouseRawRef.current = {
            x: (e.clientX / window.innerWidth - 0.5) * 2,
            y: (e.clientY / window.innerHeight - 0.5) * 2,
        }
    }, [])

    const advanceStack = useCallback(() => {
        if (isAnimating.current) return
        const cards = gsap.utils.toArray('.collage-card')
        if (!cards.length) return
        isAnimating.current = true
        const order = cardOrderRef.current
        const topCard = cards[order[0]]

        gsap.to(topCard, {
            x: 320, y: -80, rotation: 28, scale: 0.6, opacity: 0,
            duration: 0.48, ease: 'back.in(1.2)',
            onComplete: () => {
                gsap.set(topCard, { zIndex: 0 })
                const newOrder = [...order.slice(1), order[0]]
                cardOrderRef.current = newOrder
                setActiveIndex(newOrder[0])
                cards.forEach((card, domIdx) => {
                    const sp = newOrder.indexOf(domIdx)
                    const pos = STACK_POSITIONS[sp]
                    gsap.set(card, { zIndex: pos.zIndex })
                    gsap.to(card, {
                        x: pos.x, y: pos.y, rotation: pos.rotation,
                        scale: pos.scale, opacity: 1,
                        duration: 0.6, ease: 'elastic.out(1, 0.7)',
                        delay: sp * 0.04,
                    })
                })
                isAnimating.current = false
            },
        })
    }, [])

    useEffect(() => {
        const hero = heroRef.current
        if (!hero) return

        const ctx = gsap.context(() => {
            /* ── Big bold intro ── */
            const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
            tl.from('.art-canvas-wrap', { scale: 1.08, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
                .from(hero, { opacity: 0, duration: 0.3 }, 0)
                .from('.hero-eyebrow', { y: -20, opacity: 0, duration: 0.6, ease: 'expo.out' }, 0.35)
                .from('.hero-title-line', {
                    y: 100, opacity: 0,
                    duration: 1.1,
                    stagger: 0.1,
                    ease: 'expo.out',
                }, 0.55)
                .from('.hero-sub', { y: 22, opacity: 0, duration: 0.6, ease: 'power3.out' }, 1.15)
                .from('.hero-cta-btn', { scale: 0, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, 1.35)
                .from('.hero-tag', { scale: 0, opacity: 0, duration: 0.4, stagger: 0.07, ease: 'back.out(2.5)' }, 1.55)

            /* ── Decorative spins ── */
            gsap.to('.hero-star', { rotation: 360, duration: 10, repeat: -1, ease: 'none' })
            gsap.to('.hero-star-slow', { rotation: -360, duration: 18, repeat: -1, ease: 'none' })

            /* ── Card deck init ── */
            const cards = gsap.utils.toArray('.collage-card')
            cards.forEach((card, i) => {
                const pos = STACK_POSITIONS[i] || STACK_POSITIONS[STACK_POSITIONS.length - 1]
                gsap.set(card, { x: pos.x, y: pos.y, rotation: pos.rotation, scale: pos.scale, zIndex: pos.zIndex, opacity: 0 })
            })
            gsap.to(cards, { opacity: 1, duration: 0.7, stagger: 0.09, delay: 0.95, ease: 'back.out(1.5)' })

            /* ── Top card idle float ── */
            gsap.to('.collage-card-0', {
                y: '+=10', rotation: '+=2.5',
                duration: 3.8, repeat: -1, yoyo: true, ease: 'sine.inOut',
            })

            /* ── Deco element floats ── */
            gsap.utils.toArray('.hero-deco').forEach((el, i) => {
                gsap.to(el, {
                    y: gsap.utils.random(-30, 30),
                    x: gsap.utils.random(-20, 20),
                    rotation: gsap.utils.random(-20, 20),
                    duration: gsap.utils.random(4.5, 8),
                    repeat: -1, yoyo: true, ease: 'sine.inOut',
                    delay: i * 0.65,
                })
            })

            /* ── Canvas parallax ── */
            gsap.to('.art-canvas-wrap', {
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.5 },
                y: 120, scale: 1.12, ease: 'none',
            })

            /* ── Content parallax ── */
            ScrollTrigger.create({
                trigger: hero, start: 'top top', end: '60% top', scrub: 1,
                onUpdate: (self) => {
                    const p = self.progress
                    gsap.set('.hero-title-wrap', { y: p * 35 })
                    gsap.set('.collage-wrap', { y: p * -16 })
                },
            })

            /* ── Canvas fade on scroll ── */
            ScrollTrigger.create({
                trigger: hero, start: 'top top', end: '50% top', scrub: 0.8,
                onUpdate: (self) => gsap.set('.art-canvas-wrap', { opacity: 1 - self.progress * 0.35 }),
            })

            /* ── Mouse parallax ── */
            const layers = [
                { sel: '.hero-title-wrap', sx: 9, sy: 5 },
                { sel: '.collage-wrap', sx: -14, sy: -9 },
                { sel: '.hero-deco-1', sx: 26, sy: 16 },
                { sel: '.hero-deco-2', sx: -18, sy: -12 },
                { sel: '.hero-deco-3', sx: 30, sy: 19 },
                { sel: '.hero-deco-4', sx: -22, sy: -14 },
                { sel: '.art-canvas-wrap', sx: -4, sy: -2 },
            ]
            const LERP = 0.05
            const tick = () => {
                const raw = mouseRawRef.current
                const sm = mouseSmRef.current
                sm.x += (raw.x - sm.x) * LERP
                sm.y += (raw.y - sm.y) * LERP
                layers.forEach(({ sel, sx, sy }) => gsap.set(sel, { x: sm.x * sx, y: sm.y * sy }))
                rafRef.current = requestAnimationFrame(tick)
            }
            rafRef.current = requestAnimationFrame(tick)

        }, hero)

        const intervalId = setInterval(advanceStack, 2800)
        window.addEventListener('mousemove', handleMouseMove)

        return () => {
            ctx.revert()
            window.removeEventListener('mousemove', handleMouseMove)
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
            clearInterval(intervalId)
        }
    }, [handleMouseMove, advanceStack])

    return (
        <section className="hero" ref={heroRef}>
            {/* ── GENERATIVE ART CANVAS BACKGROUND ── */}
            <div className="art-canvas-wrap" ref={canvasWrapRef} aria-hidden="true">
                <ArtCanvas />
                <div className="art-canvas-grain" />
                <div className="art-canvas-overlay" />
            </div>

            {/* ── DECORATIVE SHAPES
                 Rule: max 2 accent colours in hero
                 Accent 1 — coral  (#C9615A)
                 Accent 2 — dusty-pink  (#E8A5A0)
                 Neutral  — cream at very low opacity
            ── */}
            {/* Top-right: dashed circle + ✦ in coral */}
            <div className="hero-deco hero-deco-1" aria-hidden="true">
                <svg width="72" height="72" viewBox="0 0 72 72">
                    <circle cx="36" cy="36" r="30"
                        fill="none"
                        stroke="rgba(var(--color-coral-rgb), 0.35)"
                        strokeWidth="1.5"
                        strokeDasharray="9 5" />
                </svg>
                <div className="hero-star"
                    style={{ fontSize: '1.1rem', marginTop: '4px', color: 'rgba(var(--color-coral-rgb), 0.55)' }}>✦</div>
            </div>

            {/* Bottom-left: soft dusty-pink organic blob */}
            <div className="hero-deco hero-deco-2" aria-hidden="true">
                <svg width="100" height="100" viewBox="0 0 100 100">
                    <path d="M50 10 C80 18, 95 45, 82 72 C69 99, 36 102, 18 82 C0 62, 8 32, 26 18 C44 4, 50 10, 50 10Z"
                        fill="rgba(var(--color-dusty-pink-rgb), 0.14)" />
                </svg>
            </div>

            {/* Right-mid: small coral ring, no extra colours */}
            <div className="hero-deco hero-deco-3" aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20"
                        fill="none"
                        stroke="rgba(var(--color-dusty-pink-rgb), 0.3)"
                        strokeWidth="1"
                        strokeDasharray="5 4" />
                </svg>
            </div>

            {/* Top-left: tiny filled coral dot — just a hint */}
            <div className="hero-deco hero-deco-4" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 22 22">
                    <circle cx="11" cy="11" r="9" fill="rgba(var(--color-coral-rgb), 0.22)" />
                </svg>
            </div>

            {/* ── MAIN CONTENT ── */}
            <div className="hero-content">
                {/* ── STACKED CARD DECK — LEFT ── */}
                <div className="collage-wrap" ref={collageRef}>
                    <div className="collage-deck">
                        {artImages.map((img, i) => (
                            <div
                                className={`collage-card collage-card-${i}`}
                                key={i}
                                onClick={advanceStack}
                            >
                                <img src={img.src} alt={img.alt} loading="eager" draggable={false} />
                                <div className="collage-card-overlay" />
                                <div className="collage-card-shine" />
                            </div>
                        ))}
                    </div>
                    <div className="card-dots">
                        {artImages.map((_, i) => (
                            <span
                                key={i}
                                className={`card-dot ${activeIndex === i ? 'active' : ''}`}
                            />
                        ))}
                    </div>
                </div>

                {/* ── TYPOGRAPHY — RIGHT ── */}
                <div className="hero-title-wrap">
                    <p className="hero-eyebrow">
                        Melbourne's Creative Art Market
                    </p>

                    <h1 className="hero-title" aria-label="Mellow Art Market">
                        <span className="hero-title-line">MELLOW</span>
                        <span className="hero-title-line hero-title-accent">ART</span>
                        <span className="hero-title-line">MARKET</span>
                    </h1>

                    <p className="hero-sub">
                        Where creativity comes alive — discover extraordinary art,
                        connect with local makers, and experience Melbourne's most
                        vibrant creative community.
                    </p>

                    <div className="hero-tags">
                        {/* Max 2 accent colours: coral (primary) + dusty-pink (secondary) */}
                        <span className="hero-tag hero-tag-coral">Art Market</span>
                        <span className="hero-tag hero-tag-pink">Workshops</span>
                        <span className="hero-tag hero-tag-pink">Live Events</span>
                    </div>

                    <div className="hero-cta-wrap">
                        <a href="#events" className="hero-cta-btn hero-cta-primary">
                            <span>Explore Events</span>
                            <span className="cta-arrow">→</span>
                        </a>
                        <a href="#artists" className="hero-cta-btn hero-cta-secondary">
                            <span>Meet Artists</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    )
}
