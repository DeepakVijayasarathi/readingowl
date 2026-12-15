import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const alt = 'The Reading Owl – Online Phonics Classes for Kids'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: 'linear-gradient(135deg,#ff7a1a,#e8590c)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ fontSize: 34, opacity: 0.9, display: 'flex' }}>The Reading Owl</div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 24, display: 'flex' }}>Online Phonics Classes for Kids</div>
        <div style={{ fontSize: 36, marginTop: 28, opacity: 0.95, display: 'flex' }}>Helping kids become confident readers</div>
        <div style={{ fontSize: 28, marginTop: 40, opacity: 0.85, display: 'flex' }}>India · Singapore · Australia · Dubai · USA · UK</div>
      </div>
    ),
    size
  )
}
