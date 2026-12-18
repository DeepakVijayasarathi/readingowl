import Link from 'next/link'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CareerForm from '@/components/CareerForm'
import { PAGE_META } from '@/lib/pageMeta'
import { list } from '@/lib/db'
import Icon from '@/components/Icon'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/careers'].title,
  description: PAGE_META['/careers'].description,
  alternates: { canonical: '/careers' },
}

export default async function Careers({ searchParams }) {
  const jobs = await list('jobs', { publishedOnly: true })
  const wanted = String((await searchParams)?.role || '').slice(0, 80)
  const role = jobs.some(j => j.title === wanted) ? wanted : ''
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Careers', '/careers']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Careers</nav>
        <h1>Work <span className="grad">with us</span></h1>
        <p>Interested in teaching young readers with Reading Owl? Send us your details and resume.</p>
      </div>
      {jobs.length > 0 && (
        <section className="sec alt">
          <div className="wrap career-wrap">
            <h2 className="t">Open positions</h2>
            <div className="jobs">
              {jobs.map(j => (
                <article key={j.id} className="job">
                  <h3>{j.title}</h3>
                  <p className="job-meta">{j.type && <span><Icon name="clock" size={15} /> {j.type}</span>}{j.location && <span><Icon name="pin" size={15} /> {j.location}</span>}</p>
                  <p className="job-text">{j.description}</p>
                  <a className="btn" href={`/careers?role=${encodeURIComponent(j.title)}#apply`}>Apply now <Icon name="arrow" size={17} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="sec" id="apply">
        <div className="wrap career-wrap">
          <h2 className="t">{jobs.length ? 'Apply' : 'Send us your resume'}</h2>
          <p className="lead" style={{ marginBottom: 28 }}>{jobs.length ? 'Fill in your details and attach your resume.' : 'There are no open positions listed right now, but you can still send your details.'}</p>
          <CareerForm key={role} role={role} />
        </div>
      </section>
    </Shell>
  )
}
