import fs from 'fs'
import path from 'path'

// "Powered by Meet to Manage". Shows the logo if public/logo/meettomanage.png exists, else a text wordmark.
export default function PoweredBy({ className = '' }) {
  const hasLogo = fs.existsSync(path.join(process.cwd(), 'public', 'logo', 'meettomanage.png'))
  return (
    <a className={`powered ${className}`} href="https://meettomanage.cloud/" target="_blank" rel="noopener" aria-label="Powered by Meet to Manage (opens in a new tab)">
      <span>Powered by</span>
      {hasLogo
        ? <img src="/logo/meettomanage.png" alt="Meet to Manage" height="28" style={{ height: 28, width: 'auto' }} />
        : <b className="powered-word">Meet <i>to</i> Manage</b>}
    </a>
  )
}
