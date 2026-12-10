import { ArrowUpRight, HeartPulse, Instagram, Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-main wrap">
      <div className="footer-brand">
        <Link to="/" className="brand brand-light"><span className="brand-mark"><HeartPulse size={20} /></span><span className="brand-copy"><strong>good<span>roots</span></strong><small>COMMUNITY HEALTH PROJECT</small></span></Link>
        <p>Small, practical choices can grow into healthier communities.</p>
      </div>
      <div className="footer-links"><span className="eyebrow">EXPLORE</span><Link to="/#nutrition">Nutrition guide</Link><Link to="/#activities">Activities</Link><Link to="/survey">Take the survey</Link><Link to="/progress">Project progress</Link></div>
      <div className="footer-note"><span className="eyebrow">OUR PROMISE</span><p>Clear information, local food ideas, and honest reporting from real survey responses.</p><span className="footer-leaf"><Leaf size={20} /></span></div>
    </div>
    <div className="footer-bottom wrap"><span>© {new Date().getFullYear()} Health & Nutrition Awareness</span><span>Eat well. Stay active. Spread the word.</span><Link to="/admin">Coordinator sign in <ArrowUpRight size={13} /></Link></div>
  </footer>
}
