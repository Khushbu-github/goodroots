import { useState } from 'react'
import { ArrowUpRight, HeartPulse, Menu, ShieldCheck, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  ['Home', '/'], ['About', '/#about'], ['Nutrition Guide', '/#nutrition'], ['Activities', '/#activities'],
  ['Survey', '/survey'], ['Progress', '/progress'], ['Contact', '/#contact'],
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const closeMenu = () => setOpen(false)
  return <header className="site-header">
    <div className="nav-wrap">
      <Link to="/" className="brand" onClick={closeMenu} aria-label="Health and Nutrition Awareness home">
        <span className="brand-mark"><HeartPulse size={21} strokeWidth={2.2} /></span>
        <span className="brand-copy"><strong>good<span>roots</span></strong><small>COMMUNITY HEALTH PROJECT</small></span>
      </Link>
      <button className="mobile-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map(([label, href]) => {
          const active = (href === '/survey' && location.pathname === '/survey') || (href === '/progress' && location.pathname === '/progress')
          return href.startsWith('/#') ? <a key={label} href={href} onClick={closeMenu}>{label}</a> :
            <Link key={label} to={href} onClick={closeMenu} className={active ? 'active' : ''}>{label}</Link>
        })}
        <Link to="/admin" className={`nav-admin ${location.pathname === '/admin' ? 'active' : ''}`} onClick={closeMenu}><ShieldCheck size={14}/> Coordinator sign in</Link>
        <Link to="/survey" className="nav-cta" onClick={closeMenu}>Get involved <ArrowUpRight size={15} /></Link>
      </nav>
    </div>
  </header>
}
