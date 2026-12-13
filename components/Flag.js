export default function Flag({ code, name = '', size = 28, className = '' }) {
  return <img className={`flag ${className}`} src={`/flags/${code}.svg`} alt={name ? `Flag of ${name}` : ''} width={size} height={Math.round(size * 0.75)} loading="lazy" />
}
