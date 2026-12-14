import Link from 'next/link'
import { getSettings } from '@/lib/db'
import { demoLink, waLink, SITE_URL } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Phonics Glossary: Simple Definitions for Parents',
  description: 'Plain-English definitions of common phonics terms: phoneme, grapheme, blending, segmenting, digraph, consonant blend, tricky words, magic e and more.',
  alternates: { canonical: '/phonics-glossary' },
}

const TERMS = [
  ['Phonics', 'A way of teaching reading by linking letters (or letter groups) with the sounds they make, so children can sound out words.'],
  ['Phoneme', 'The smallest unit of sound in a word. The word "cat" has three phonemes: /k/, /a/, /t/.'],
  ['Grapheme', 'The letter or letters that represent a phoneme. In "ship", the grapheme "sh" represents one sound.'],
  ['Blending', 'Saying each sound in a word and pushing them together to read it: c-a-t becomes "cat". Blending is used for reading.'],
  ['Segmenting', 'Splitting a spoken word into its individual sounds so you can spell it: "dog" becomes d-o-g. Segmenting is used for spelling.'],
  ['Decoding', 'Working out how to read a word by using the sounds of its letters.'],
  ['CVC word', 'A word made of a consonant, a vowel and a consonant, such as cat, sit and dog.'],
  ['Consonant blend', 'Two or three consonants together where you can still hear each sound, such as bl in black, st in stop and str in street.'],
  ['Digraph', 'Two letters that make one sound, such as sh in ship, ch in chip, th in thin and ai in rain.'],
  ['Trigraph', 'Three letters that make one sound, such as igh in night and dge in fridge.'],
  ['Short vowel', 'The usual quick sound of a vowel, as in cat, pet, sit, hot and sun.'],
  ['Long vowel', 'A vowel that says its own name, as in cake, bike, home and cube.'],
  ['Magic e (split digraph)', 'A silent e at the end of a word that makes the earlier vowel long: cap becomes cape, kit becomes kite.'],
  ['Floss rule', 'In short words that end in f, l or s after a single short vowel, the last letter is usually doubled: huff, bell, miss.'],
  ['CK rule', 'After a short vowel at the end of a word, the /k/ sound is usually spelt ck: back, duck, rock.'],
  ['Tricky word', 'A common word where some or all of the spelling does not follow the usual rules, such as the, was and said.'],
  ['Alternative spelling', 'A different way of writing the same sound. The long a sound can be ai (rain), ay (play) or a_e (cake).'],
  ['Fluency', 'Reading smoothly, accurately and with expression, without having to sound out every word.'],
]

export default async function Glossary() {
  const s = await getSettings()
  const ld = {
    '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'Phonics glossary', url: `${SITE_URL}/phonics-glossary`,
    hasDefinedTerm: TERMS.map(([name, d]) => ({ '@type': 'DefinedTerm', name, description: d, inDefinedTermSet: `${SITE_URL}/phonics-glossary` })),
  }
  return (
    <Shell>
      <JsonLd data={[ld, breadcrumbLd([['Home', '/'], ['Phonics glossary', '/phonics-glossary']])]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Phonics glossary</nav>
        <h1>Phonics glossary for <span className="grad">parents</span></h1>
        <p>Plain-English meanings of the words you will hear in phonics lessons.</p>
      </div>
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <dl className="gloss">
            {TERMS.map(([t, d]) => (
              <div key={t} className="gloss-item" id={t.toLowerCase().replace(/[^a-z]+/g, '-')}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
          <p className="center" style={{ marginTop: 34 }}>See these ideas in action in our <Link className="link" href="/classes">three-level phonics programme</Link> or read our <Link className="link" href="/blog">parent guides</Link>.</p>
        </div>
      </section>
      <CtaBand demo="/book-demo" wa={waLink(s)} cta={s.ctaText} />
    </Shell>
  )
}
