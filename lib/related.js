const STOP = new Set(['what', 'when', 'where', 'which', 'your', 'with', 'into', 'from', 'that', 'this', 'they', 'their', 'about', 'should', 'child', 'children', 'phonics', 'online', 'class', 'classes', 'guide', 'simple', 'easy', 'best', 'first', 'learn', 'learning'])
const words = value => new Set(String(value || '').toLowerCase().match(/[a-z0-9]+/g)?.filter(word => word.length > 3 && !STOP.has(word)) || [])

export function relatedPosts(post, posts, limit = 3) {
  const target = words(`${post.title} ${post.focusKeyword || ''} ${post.excerpt || ''}`)
  return posts.filter(item => item.id !== post.id).map(item => {
    const candidate = words(`${item.title} ${item.focusKeyword || ''} ${item.excerpt || ''}`)
    const overlap = [...target].filter(word => candidate.has(word)).length
    const category = item.category === post.category ? 3 : 0
    return { item, score: overlap * 2 + category }
  }).sort((a, b) => b.score - a.score || new Date(b.item.date) - new Date(a.item.date)).slice(0, limit).map(row => row.item)
}
