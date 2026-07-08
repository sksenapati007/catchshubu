import { motion, useReducedMotion } from 'framer-motion'
import { Calendar, MapPin, Building2 } from 'lucide-react'
import { Tag } from '@/components/ui/Tag'

const EXPERIENCES = [
  {
    title: 'Senior Product Engineer',
    company: 'Cakewalk Information Technologies LLC',
    location: 'Dubai, UAE',
    period: 'Sep 2021 — Present',
    type: 'Full-time',
    achievements: [
      'Integrated 5+ payment gateways on a platform doing 10K–100K txns/day with webhooks, retry logic & reconciliation — lifting successful conversions by 82%',
      'Optimised 4.2M+ record transaction tables with compound indexes, cutting query latency ~80% and eliminating timeout errors',
      'Built dynamic RabbitMQ queue provisioning with vhost isolation and migrated real-time exports from WebSocket to SSE, hardening broker security',
      'Developed EMQX MQTT broker integration (MQTTS + WSS) on the Bun runtime with auto-reconnect for resilient real-time delivery',
      'Architected Express→NestJS (Fastify) migration and a Yarn Workspaces monorepo unifying 5+ codebases — cutting deployment friction 17%',
      'Set up OpenTelemetry distributed tracing to Grafana Cloud Tempo with <5ms overhead, and a multi-cloud benchmarking service informing a 30% infra cost cut',
      'Built browser-based VoIP dialer (JWT, E.164) and memoized per-request auth via WeakMap — cutting auth overhead ~97% on hot routes',
      'Mentored junior engineers, drove coding standards, and refined acceptance criteria with QA for predictable releases',
    ],
    technologies: ['TypeScript', 'Node.js', 'NestJS', 'React', 'Remix', 'Redis', 'RabbitMQ', 'PostgreSQL', 'MQTT', 'OpenTelemetry', 'Bun'],
  },
  {
    title: 'Smart TV Engineer (BBC TAL)',
    company: 'Bufferzero Consultancy',
    location: 'Bengaluru, India',
    period: 'Jan 2021 — Apr 2021',
    type: 'Contract',
    achievements: [
      'Developed Sony LIV Smart TV app features using the BBC Television Application Layer (TAL) framework across Samsung Tizen OS and LG WebOS',
      'Built and tested TV-optimised UI components, navigation flows, and remote-control input handling for consistent cross-device UX',
      'Operated within a multi-vendor delivery chain (Bufferzero → Logituit → Tata ELXSI → Sony LIV) under enterprise delivery constraints',
    ],
    technologies: ['BBC TAL', 'Tizen OS', 'WebOS', 'JavaScript', 'Smart TV'],
  },
  {
    title: 'Project Manager',
    company: 'ODKART Pvt Ltd',
    location: 'Bhubaneswar, India',
    period: 'Jul 2020 — Sep 2020',
    type: 'Full-time',
    achievements: [
      'Directed a remote engineering team to build and ship an HR Windows application in C#, owning the engineering and content roadmap end-to-end',
      'Launched acquisition campaigns across Google, Facebook & LinkedIn Ads with email and WhatsApp outreach — increasing qualified leads by 33%',
      'Produced marketing collateral and UI assets in Figma and Canva, saving the team 2 hours/week in design throughput',
    ],
    technologies: ['C#', 'Google Ads', 'Facebook Ads', 'LinkedIn Ads', 'MailChimp', 'Figma', 'Canva'],
  },
  {
    title: 'Full Stack Engineer (Flutter)',
    company: 'Higgle.io',
    location: 'Bengaluru, India',
    period: 'Mar 2020 — May 2020',
    type: 'Full-time',
    achievements: [
      'Designed responsive Flutter UIs for a food-networking app, implementing MobX, Bloc & Redux with GraphQL data flows — reducing render issues by 12%',
      'Boosted user engagement by 5% through close product collaboration on UI behaviour refinements across multiple device sizes',
    ],
    technologies: ['Flutter', 'GraphQL', 'MobX', 'Bloc', 'Redux', 'Mobile'],
  },
]

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}
const list = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export function Experience() {
  const reduced = useReducedMotion()
  const vp = reduced ? undefined : { once: true, margin: '-60px' as const }

  return (
    <section id="experience" aria-labelledby="experience-heading">
      <hr className="section-divider" />

      <div className="px-4 sm:px-6 lg:px-10 xl:px-14 py-[72px]">

        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          whileInView={reduced ? undefined : { opacity: 1 }}
          viewport={vp}
          transition={{ duration: 0.5 }}
          className="mb-2"
        >
          <span className="eyebrow">Experience</span>
        </motion.div>

        <motion.h2
          id="experience-heading"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={vp}
          transition={{ duration: 0.5 }}
          className="font-serif font-normal mb-4"
          style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', color: 'var(--c-text-1)' }}
        >
          A track record of shipping
        </motion.h2>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 8 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={vp}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-12 text-sm sm:text-base leading-relaxed max-w-[560px]"
          style={{ color: 'var(--c-text-2)' }}
        >
          6+ years across startups and enterprise — from food-tech and Smart TV in Bengaluru to a B2B iGaming and fintech platform in Dubai.
        </motion.p>

        <motion.div
          variants={reduced ? undefined : list}
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'visible'}
          viewport={vp}
          className="relative mx-auto max-w-[720px]"
        >
          {/* Timeline spine */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 w-px"
            style={{ left: '5px', background: 'var(--c-border)' }}
          />

          <div className="space-y-6">
            {EXPERIENCES.map(exp => (
              <motion.div key={exp.company + exp.period} variants={reduced ? undefined : item} className="relative pl-8">
                {/* Node */}
                <span
                  aria-hidden="true"
                  className="absolute top-2 h-[10px] w-[10px] rounded-full"
                  style={{ left: '0px', background: 'var(--c-accent)', boxShadow: '0 0 0 3px var(--c-base)' }}
                />

                <div
                  style={{
                    border: '1px solid var(--c-border)',
                    borderRadius: '6px',
                    padding: '20px 22px',
                    background: 'var(--c-surface)',
                    transition: 'border-color 200ms ease',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--c-muted)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--c-border)')}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className="font-mono text-[10px] uppercase tracking-widest border px-2 py-0.5 rounded-[4px]"
                      style={{ color: 'var(--c-text-2)', borderColor: 'var(--c-border)' }}
                    >
                      {exp.type}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px]" style={{ color: 'var(--c-text-3)' }}>
                      <Calendar size={12} strokeWidth={1.5} /> {exp.period}
                    </span>
                  </div>

                  <h3 className="font-serif leading-snug mb-1" style={{ fontSize: '18px', color: 'var(--c-text-1)' }}>
                    {exp.title}
                  </h3>

                  <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]" style={{ color: 'var(--c-text-3)' }}>
                    <span className="inline-flex items-center gap-1">
                      <Building2 size={12} strokeWidth={1.5} /> {exp.company}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} strokeWidth={1.5} /> {exp.location}
                    </span>
                  </div>

                  <ul className="mb-4 space-y-1.5">
                    {exp.achievements.map((a, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full"
                          style={{ background: 'var(--c-accent)' }}
                        />
                        <span className="text-[13px] leading-relaxed" style={{ color: 'var(--c-text-2)' }}>
                          {a}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5">
                    {exp.technologies.map(tech => <Tag key={tech}>{tech}</Tag>)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  )
}
