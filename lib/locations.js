// Content for country landing pages (/online-phonics-classes/[slug]). Written to be genuinely distinct per region.
export const LOCATIONS = [
  { slug: 'india', code: 'in', name: 'India', tz: 'India Standard Time (IST)',
    intro: 'Strong early reading is the foundation for everything a child learns at school. Our live online phonics classes bring friendly, structured reading lessons to families across India, in any city or town.',
    points: ['Learn from home, with no travel or fixed centre timings', 'Class times planned around school and tuition schedules', 'Clear, step-by-step phonics that supports English reading', 'Playful lessons that keep young children engaged'],
    why: 'Many families in India want their children to read confidently in English from an early age. Phonics gives children a reliable way to sound out unfamiliar words instead of guessing, which helps at school and at home.',
    faq: [['Can my child join from any city in India?', 'Yes. Classes are live and online, so all you need is a device and an internet connection.'], ['What time are the classes?', 'We plan timings around India Standard Time and your child’s school routine. Message us to find a slot.']] },
  { slug: 'singapore', code: 'sg', name: 'Singapore', tz: 'Singapore Time (SGT)',
    intro: 'In a busy, bilingual city, a confident start in English reading matters. The Reading Owl offers live online phonics classes for children in Singapore, taught in a warm and playful way.',
    points: ['Live online classes at times that suit Singapore families', 'Systematic phonics that builds decoding skills', 'Short, engaging sessions for young attention spans', 'Supports reading at school and in the home language mix'],
    why: 'English is the main language of instruction in Singapore schools, and many children grow up hearing more than one language at home. Phonics gives them a consistent way to connect English sounds with letters.',
    faq: [['Do you teach children from bilingual homes?', 'Yes. Phonics is a great fit for children who hear more than one language, because it focuses on the sounds of English.'], ['What time zone do classes use?', 'We schedule around Singapore Time. Message us and we will find a suitable time.']] },
  { slug: 'australia', code: 'au', name: 'Australia', tz: 'Australian time zones (AEST, ACST, AWST)',
    intro: 'Whether you are in Sydney, Melbourne, Brisbane, Perth or beyond, our live online phonics classes give your child friendly support with learning to read.',
    points: ['Flexible class times across Australian time zones', 'Explicit, step-by-step phonics teaching', 'Extra practice that complements what children learn at school', 'Playful live lessons from the comfort of home'],
    why: 'Many Australian schools place strong emphasis on systematic phonics in the early years. Extra, gentle practice outside school can help children feel more confident with letter sounds and blending.',
    faq: [['Can you work with Australian time zones?', 'Yes. Australia spans several time zones, and we plan class times around where you live.'], ['Will this fit alongside school phonics?', 'Yes. Our lessons are designed to reinforce the same core skills: letter sounds, blending and reading simple words.']] },
  { slug: 'dubai', code: 'ae', name: 'Dubai & UAE', tz: 'Gulf Standard Time (GST)',
    intro: 'Dubai is home to families from all over the world. Our live online phonics classes give children across Dubai and the UAE a joyful, structured start with reading.',
    points: ['Live classes planned around Gulf Standard Time', 'Suits children in British, American, Indian and other curricula', 'Short lessons that fit around school and activities', 'Warm, encouraging teaching for young learners'],
    why: 'Schools in the UAE follow many different curricula, so children can start reading at different stages. Phonics gives every child the same strong foundation in letter sounds and blending, whatever school they attend.',
    faq: [['Does this work with my child’s school curriculum?', 'Phonics is a core early reading skill in many curricula, so our lessons complement most of them.'], ['What time are classes in the UAE?', 'We plan around Gulf Standard Time and your family’s schedule.']] },
  { slug: 'usa', code: 'us', name: 'USA', tz: 'US time zones (Eastern, Central, Mountain, Pacific)',
    intro: 'Families across the United States are looking for effective ways to help children learn to read. The Reading Owl offers live online phonics classes that are friendly, structured and fun.',
    points: ['Class times arranged across US time zones', 'Explicit phonics that builds decoding and blending', 'Great as extra support alongside school or homeschooling', 'Playful sessions that keep children motivated'],
    why: 'Phonics-based instruction is a major focus of early reading education in the US. Our small, friendly online lessons give children extra practice with sounds, blending and reading real words.',
    faq: [['Do you work with US time zones?', 'Yes. Tell us where you are and we will find a time that works.'], ['Is this suitable for homeschoolers?', 'Yes. Many homeschooling families use phonics classes to add structure to early reading.']] },
  { slug: 'uk', code: 'gb', name: 'United Kingdom', tz: 'UK time (GMT/BST)',
    intro: 'Synthetic phonics is at the heart of early reading in the UK. Our live online phonics classes give children across England, Scotland, Wales and Northern Ireland friendly extra support.',
    points: ['Live online lessons at after-school and weekend-friendly times', 'Sound-by-sound teaching that builds blending skills', 'Helpful preparation for school phonics checks', 'Fun, confidence-building sessions for little learners'],
    why: 'In England, children take a phonics screening check in Year 1, and schools teach reading through synthetic phonics. Extra practice at home helps children feel ready and confident.',
    faq: [['Will this help with the Year 1 phonics check?', 'Our lessons practise the same core skills, such as sounding out and blending words. They are designed to build confidence rather than to coach for a test.'], ['What times are available?', 'We plan classes around UK time and your family’s routine. Message us to find a slot.']] },
]
export const getLocation = slug => LOCATIONS.find(l => l.slug === slug)

// Name as it reads after "in": "in the USA", "in the UK"
export const placeOf = l => ({ usa: 'the USA', uk: 'the UK' }[l.slug] || l.name)
export const locationMeta = l => ({
  title: `Online Phonics Classes in ${placeOf(l)}`,
  description: `Live online phonics classes for children in ${placeOf(l)}, one-to-one or small groups, from age 3.5. Build sounds, blending and reading.`,
})
