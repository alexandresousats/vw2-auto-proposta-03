import { Link } from 'react-router-dom'

export default function Logo({ className = '', to = '/', invert = false, size = 'md' }) {
  const height = size === 'lg' ? 'h-10 sm:h-14' : 'h-6 sm:h-7'
  return (
    <Link to={to} className={`inline-flex items-center ${className}`}>
      <img
        src="/logo.png"
        alt="VW2 Digital"
        className={`${height} w-auto ${invert ? 'brightness-0 invert' : ''}`}
      />
    </Link>
  )
}
