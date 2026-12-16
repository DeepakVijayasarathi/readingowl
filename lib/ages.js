export const AGE_PAGES = [
  {
    slug: '4-year-olds', age: 4, title: 'Online Phonics Classes for 4 Year Olds',
    description: 'Live online phonics classes for 4 year olds. Gentle lessons introduce letter sounds, listening and early blending through games and guided practice.',
    intro: 'At four, reading should feel playful rather than pressured. Our live lessons help children notice sounds, connect them with letters and begin blending simple words at a pace that suits their attention and confidence.',
    ready: ['Enjoys rhymes, songs or word games', 'Notices letters in names, signs or books', 'Can listen to a short story or activity', 'Is curious about how words are read'],
    learn: ['Clear letter sounds without an extra “uh”', 'Listening for the first and last sound in a word', 'Joining familiar sounds to read short words', 'Early pencil control, letter formation and vocabulary'],
    practice: 'Play “I spy” with sounds, find one target letter around the house and blend two or three familiar sounds with a sliding finger. Five cheerful minutes is enough.',
    faq: [['Is four too young to start phonics?', 'No, if the teaching is playful, brief and matched to the child. Readiness matters more than completing worksheets or reaching a fixed target.'], ['Should a 4-year-old already be reading?', 'Not necessarily. Children develop at different rates. At this age, sound awareness, language, enjoyment of books and a few secure letter sounds are valuable foundations.'], ['How long should a lesson be?', 'Young children benefit from varied, interactive activities and movement. The right length depends on the child, so the teacher adjusts the pace and level.']],
  },
  {
    slug: '5-year-olds', age: 5, title: 'Online Phonics Classes for 5 Year Olds',
    description: 'Structured online phonics classes for 5 year olds. Build secure letter sounds, blending, segmenting and confidence reading simple sentences.',
    intro: 'Five-year-olds often know some letters but need a reliable method for reading unfamiliar words. We connect sound knowledge with blending, spelling and simple books so children move beyond guessing.',
    ready: ['Knows some letter names or sounds', 'Tries to read signs, labels or simple books', 'Can hear the first sound in familiar words', 'Needs help blending sounds smoothly'],
    learn: ['Secure common letter-sound relationships', 'Continuous blending for CVC words such as sun and map', 'Segmenting spoken words for early spelling', 'Reading short captions and sentences with meaning'],
    practice: 'Build a three-letter word with cards, touch each sound, then slide a finger underneath while saying the whole word. Change one letter at a time to make a short word chain.',
    faq: [['What phonics should a 5-year-old know?', 'Many children are learning common letter sounds, blending short words and spelling by listening for sounds. The exact sequence varies, so teaching should begin from what the child can do securely.'], ['What if my child memorises books but cannot read new words?', 'That often means decoding needs more practice. Use an unfamiliar simple word, encourage the child to check every sound and avoid asking them to guess from the picture.'], ['Can online phonics work at this age?', 'Yes, when teaching is live, interactive and structured. A teacher can model sounds, watch the child blend and adjust the activity immediately.']],
  },
  {
    slug: '6-year-olds', age: 6, title: 'Online Phonics Classes for 6 Year Olds',
    description: 'Online phonics and reading classes for 6 year olds. Strengthen blending, vowel patterns, spelling and fluent sentence reading with personal support.',
    intro: 'At six, some children read simple books while others still find blending difficult. Our teachers identify the missing step, revisit it without embarrassment and build towards accurate, increasingly fluent reading.',
    ready: ['Reads short words but guesses longer ones', 'Knows sounds but cannot blend them consistently', 'Finds vowel patterns or spelling confusing', 'Reads slowly and loses the meaning of a sentence'],
    learn: ['Fast, accurate blending without guessing', 'Digraphs and common long-vowel spelling patterns', 'Segmenting words for more confident spelling', 'Fluency, expression and understanding in connected text'],
    practice: 'Choose one spelling pattern and sort six words by sound. Read each word, use two in funny sentences and finish with an easy book containing the same pattern.',
    faq: [['Should a 6-year-old be able to read fluently?', 'Reading development varies. Many six-year-olds are still consolidating decoding. Accuracy comes before speed, and suitable support should focus on the exact skill that is insecure.'], ['What if my child knows sounds but cannot blend?', 'Reduce the task to short familiar words, avoid pauses between sounds and model continuous blending. Persistent difficulty deserves a closer look from the school or a suitable reading professional.'], ['Can phonics help with spelling too?', 'Yes. Segmenting is the reverse of blending: children say a word slowly, identify its sounds and choose letters or patterns to represent them.']],
  },
]

export const getAgePage = slug => AGE_PAGES.find(page => page.slug === slug)
