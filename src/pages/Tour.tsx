import { About } from '@/components/About'
import { Contact } from '@/components/Contact'
import { Experience } from '@/components/Experience'
import { Goals } from '@/components/Goals'
import { Hero } from '@/components/Hero'
import { PersonalProjects } from '@/components/PersonalProjects'
import { Projects } from '@/components/Projects'
import { TourGuide } from '@/components/tour/TourGuide'
import { CustomCursor } from '@/components/ui/CustomCursor'
import { PageSpotlight } from '@/components/ui/PageSpotlight'

const Tour = () => (
  <div className="relative min-h-screen">
    <div className="grain" aria-hidden="true" />
    <PageSpotlight />
    <CustomCursor />
    <main className="pb-64">
      <Hero />
      <About />
      <Projects />
      <PersonalProjects />
      <Experience />
      <Goals />
      <Contact />
    </main>
    <TourGuide />
  </div>
)

export default Tour
