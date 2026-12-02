import Elias from '@/components/ui/elias-author-hero'
import { SiteSections } from '@/components/site-sections'
import { HERO } from '@/content/harvey'

export default function App() {
  return (
    <>
      <Elias {...HERO} />
      <SiteSections />
    </>
  )
}
