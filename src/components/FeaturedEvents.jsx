import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import art1 from '../assets/asset-mellowart-1.png'
import art2 from '../assets/asset-mellowart-2.png'
import art3 from '../assets/asset-mellowart-3.png'

const brandColors = {
    coral: '#C9615A',
    pink: '#E8A5A0',
    sage: '#8EBF9E',
    powder: '#8BB5C8',
    sand: '#C4AB96'
}

gsap.registerPlugin(ScrollTrigger)

const events = [
    {
        title: 'Summer Solstice Market',
        date: 'March 15, 2026',
        tag: 'Upcoming',
        color: brandColors.coral,
        image: art1,
    },
    {
        title: 'Ceramic Collective',
        date: 'April 5, 2026',
        tag: 'Upcoming',
        color: brandColors.pink,
        image: art2,
    },
    {
        title: 'Makers & Shakers',
        date: 'May 20, 2026',
        tag: 'Coming Soon',
        color: brandColors.powder,
        image: art3,
    },
]

export default function FeaturedEvents() {
    const sectionRef = useRef(null)

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.section-header h2', {
                scrollTrigger: {
                    trigger: '.featured-events .section-header',
                    start: 'top 80%',
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            })

            gsap.from('.section-header p', {
                scrollTrigger: {
                    trigger: '.featured-events .section-header',
                    start: 'top 80%',
                },
                y: 30,
                opacity: 0,
                duration: 0.6,
                delay: 0.2,
                ease: 'power3.out',
            })

            gsap.from('.event-card', {
                scrollTrigger: {
                    trigger: '.events-grid',
                    start: 'top 80%',
                },
                y: 80,
                opacity: 0,
                duration: 0.8,
                stagger: 0.2,
                ease: 'power3.out',
            })
        }, sectionRef)

        return () => ctx.revert()
    }, [])

    return (
        <section
            className="featured-events section-padding"
            id="events"
            ref={sectionRef}
        >
            <div className="container">
                <div className="section-header">
                    <h2>Upcoming Events</h2>
                    <p>Discover our next creative gatherings and immersive experiences</p>
                </div>

                <div className="events-grid">
                    {events.map((event, i) => (
                        <div className="event-card" key={i}>
                            <img
                                className="event-card-bg"
                                src={event.image}
                                alt={event.title}
                                loading="lazy"
                            />
                            <div className="event-card-overlay" />
                            <div className="event-card-content">
                                <span
                                    className="event-card-tag"
                                    style={{ background: event.color }}
                                >
                                    {event.tag}
                                </span>
                                <h3 className="event-card-title">{event.title}</h3>
                                <span className="event-card-date">{event.date}</span>
                            </div>
                            <div className="event-card-arrow">↗</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
