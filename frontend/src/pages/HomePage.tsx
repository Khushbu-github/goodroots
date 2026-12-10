import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck, Check, Droplets, HandHeart, Heart, HeartPulse, Leaf, Moon, ShieldCheck, Sparkles, Sun, Users, Utensils, Wheat, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FoodIllustration } from '../components/FoodIllustration'

const objectives = [
  { n: '01', title: 'Spread awareness', text: 'Make balanced, affordable eating easier to understand and put into practice.', icon: BookOpenCheck },
  { n: '02', title: 'Understand habits', text: 'Listen first: learn about everyday food choices and community needs.', icon: Heart },
  { n: '03', title: 'Build healthy habits', text: 'Encourage hydration, hygiene, rest and movement through practical action.', icon: Sparkles },
  { n: '04', title: 'Involve the community', text: 'Bring local health workers, schools and community groups into the work.', icon: Users },
]
const audiences = [
  { title: 'School children', note: 'Build a strong foundation early', icon: '01', tone: 'sage' },
  { title: 'Women & girls', note: 'Support informed everyday choices', icon: '02', tone: 'peach' },
  { title: 'College students', note: 'Turn awareness into peer action', icon: '03', tone: 'butter' },
]
const nutrients = [
  { name: 'Iron', use: 'Helps prevent anaemia', sources: 'Leafy greens, jaggery, ragi', icon: Zap, tone: 'peach' },
  { name: 'Calcium', use: 'Supports strong bones and teeth', sources: 'Milk, curd, ragi', icon: ShieldCheck, tone: 'sage' },
  { name: 'Vitamin D', use: 'Supports bone health and immunity', sources: 'Sunlight, eggs, fortified milk', icon: Sun, tone: 'butter' },
  { name: 'Vitamin B12', use: 'Supports nerves and blood cells', sources: 'Milk, curd, eggs', icon: HeartPulse, tone: 'lavender' },
  { name: 'Iodine', use: 'Supports thyroid function', sources: 'Iodised salt', icon: Sparkles, tone: 'blue' },
]
const activities = [
  { title: 'Awareness talks', desc: 'Friendly sessions on balanced meals, nutrients and daily habits.', icon: BookOpenCheck, tag: 'LEARN TOGETHER', color: 'sage' },
  { title: 'Health camps', desc: 'Connect neighbours with local doctors and community organisations.', icon: HeartPulse, tag: 'COMMUNITY CARE', color: 'peach' },
  { title: 'Cooking demos', desc: 'Make affordable millet, dal and sprout dishes together.', icon: Utensils, tag: 'COOK & SHARE', color: 'butter' },
  { title: 'Hygiene demos', desc: 'Practice handwashing and everyday food safety step by step.', icon: Droplets, tag: 'HEALTHY HABITS', color: 'blue' },
  { title: 'Posters & pamphlets', desc: 'Take clear, practical nutrition reminders home and share them.', icon: Leaf, tag: 'SPREAD THE WORD', color: 'lavender' },
  { title: 'Social campaigns', desc: 'Use student-led messages to bring useful ideas to more people.', icon: Users, tag: 'PASS IT ON', color: 'sage' },
]
const timeline = [
  ['01', 'Plan & prepare', 'Finalise the group, share team roles and confirm permissions.', 'Bring the team together, agree on responsibilities and get permission from local partners before community sessions begin.'],
  ['02', 'Listen first', 'Prepare and conduct the baseline awareness survey.', 'Invite participants to complete the short survey before activities. Keep their participant IDs so they can return for the follow-up.'],
  ['03', 'Learn by doing', 'Hold awareness sessions and affordable cooking demonstrations.', 'Share balanced-meal ideas, prepare millet, dal or sprout dishes, and practice hygiene together.'],
  ['04', 'Connect & follow up', 'Organise a health camp and conduct the post-program survey.', 'Partner with local health workers or an NGO, then invite participants to answer the same questions using their original ID.'],
  ['05', 'Reflect & share', 'Analyse the data and prepare the project report and presentation.', 'Compare paired responses, organise photographs and attendance, and document what the community learned.'],
]
const foodTips: Record<string, string> = {
  staples: 'Choose a familiar staple such as rice, roti or millet, based on what is available at home.',
  protein: 'Dal, beans and eggs can add protein to everyday meals. Pair them with a staple you already eat.',
  produce: 'Seasonal vegetables and fruit bring colour and variety. Fresh, frozen or locally available options can all fit.',
  calcium: 'Milk, curd and ragi are familiar calcium sources. Choose what suits your household and access.',
}

export function HomePage() {
  const [selectedFood, setSelectedFood] = useState('staples')
  const [activeWeek, setActiveWeek] = useState('01')
  return <main>
    <section className="hero-section">
      <div className="hero-grid wrap">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-icon"><Leaf size={14} /></span> COMMUNITY HEALTH, ROOTED IN EVERYDAY LIFE</div>
          <h1>Eat Well.<br /><em>Stay Active.</em><br />Spread the Word.</h1>
          <p className="hero-lede">Empowering communities with practical knowledge about balanced diets, nutrition, hygiene and healthier lifestyles.</p>
          <div className="hero-actions"><a className="button button-primary" href="/#nutrition">Explore nutrition <ArrowRight size={17} /></a><Link className="button button-quiet" to="/survey">Take the awareness survey <ArrowUpRight size={17} /></Link></div>
          <div className="hero-trust"><div className="avatar-stack"><span>H</span><span>N</span><span>A</span></div><p><strong>Healthier choices, shared.</strong><br />For every age and every table.</p></div>
        </div>
        <div className="hero-visual"><FoodIllustration /><div className="visual-caption"><span className="caption-icon"><Wheat size={17} /></span><span><strong>Good food, close to home</strong><small>Local ingredients. Everyday goodness.</small></span></div></div>
        <a className="hero-scroll" href="/#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        <div className="hero-index"><span>01</span> / 05</div>
      </div>
    </section>

    <section className="intro-strip" id="about">
      <div className="wrap intro-grid"><div><span className="eyebrow">A COMMUNITY OUTREACH INITIATIVE</span><h2>Better health begins<br />with what we know.</h2></div><div className="intro-body"><p>Good nutrition is about more than what is on the plate. It is knowledge, confidence and small habits shared across a community. This project brings practical ideas within reach.</p><a className="text-link" href="/#objectives">What we’re working toward <ArrowRight size={16} /></a></div><div className="intro-seal"><HandHeart size={32} /><span>ROOTED IN<br />COMMUNITY</span></div></div>
    </section>

    <section className="objectives-section section-pad" id="objectives">
      <div className="wrap"><div className="section-heading split-heading"><div><span className="eyebrow">THE HEART OF THE PROJECT</span><h2>Awareness that<br /><em>leads somewhere.</em></h2></div><p>We connect what people learn with what they can try at home, in school and with one another.</p></div>
        <div className="objective-grid">{objectives.map(({ n, title, text, icon: Icon }) => <article className="objective-card" key={title}><div className="objective-top"><span>{n}</span><Icon size={20} /></div><h3>{title}</h3><p>{text}</p><span className="objective-line" /></article>)}</div>
        <div className="audience-row"><span className="eyebrow">MADE FOR OUR COMMUNITY</span><div className="audience-cards">{audiences.map((item) => <div className="audience-card" key={item.title}><span className={`audience-number ${item.tone}`}>{item.icon}</span><span><strong>{item.title}</strong><small>{item.note}</small></span><ArrowUpRight size={16} /></div>)}</div></div>
        <div className="outcome-strip"><div><span className="eyebrow">WHAT GOOD PROGRESS CAN LOOK LIKE</span><h3>Awareness that finds its way into everyday life.</h3></div><div className="outcome-items"><span><Check size={14}/> More confidence about balanced meals</span><span><Check size={14}/> Better understanding of key nutrients</span><span><Check size={14}/> Healthy habits practiced and shared</span></div></div>
      </div>
    </section>

    <section className="why-section">
      <div className="wrap why-layout"><div className="why-copy"><span className="eyebrow eyebrow-light">WHY NUTRITION AWARENESS MATTERS</span><h2>When we know better,<br /><em>we can care better.</em></h2><p>Nutrition challenges affect families across India. Awareness can help people recognise nourishing, affordable options and make informed choices for their everyday lives.</p><span className="why-source">NFHS-5 · 2019–21 · Figures supplied in the project brief</span></div>
        <div className="stat-grid"><article className="stat-card"><span className="stat-number">57<span>%</span></span><span className="stat-rule"/><p>of women aged 15–49<br />are anaemic</p><small>WOMEN'S HEALTH</small></article><article className="stat-card stat-highlight"><span className="stat-number">67<span>%</span></span><span className="stat-rule"/><p>of children aged 6–59 months<br />are anaemic</p><small>CHILD HEALTH</small></article><article className="stat-card"><span className="stat-number">35.5<span>%</span></span><span className="stat-rule"/><p>of children under five<br />are stunted</p><small>EARLY GROWTH</small></article></div>
      </div>
    </section>

    <section className="nutrition-section section-pad" id="nutrition">
      <div className="wrap"><div className="section-heading"><span className="eyebrow">NUTRITION, MADE PRACTICAL</span><h2>A balanced plate is<br /><em>a good place to start.</em></h2><p>Choose a mix of food groups with ingredients that are familiar, affordable and easy to find.</p></div>
        <div className="plate-guide"><div className="plate-guide-art"><FoodIllustration /><span className="guide-sticker">A little<br />balance<br />every day</span></div><div className="plate-guide-copy"><span className="eyebrow">BUILD YOUR EVERYDAY PLATE</span><h3>Simple food.<br />Strong foundations.</h3><p>Think variety over perfection. Pair staple foods with pulses or other protein, vegetables, fruit and a source of dairy where available.</p><div className="food-groups"><button type="button" aria-pressed={selectedFood === 'staples'} className={selectedFood === 'staples' ? 'selected' : ''} onClick={() => setSelectedFood('staples')}><span className="food-dot dot-grain"><Wheat size={16} /></span><span><strong>Staples</strong><small>Rice, roti, millets</small></span></button><button type="button" aria-pressed={selectedFood === 'protein'} className={selectedFood === 'protein' ? 'selected' : ''} onClick={() => setSelectedFood('protein')}><span className="food-dot dot-protein"><Zap size={16} /></span><span><strong>Protein foods</strong><small>Dal, beans, eggs</small></span></button><button type="button" aria-pressed={selectedFood === 'produce'} className={selectedFood === 'produce' ? 'selected' : ''} onClick={() => setSelectedFood('produce')}><span className="food-dot dot-veg"><Leaf size={16} /></span><span><strong>Colour & fibre</strong><small>Seasonal veg and fruit</small></span></button><button type="button" aria-pressed={selectedFood === 'calcium'} className={selectedFood === 'calcium' ? 'selected' : ''} onClick={() => setSelectedFood('calcium')}><span className="food-dot dot-dairy"><Heart size={16} /></span><span><strong>Calcium sources</strong><small>Milk, curd, ragi</small></span></button></div><div className="food-group-tip" aria-live="polite"><Sparkles size={15}/><p>{foodTips[selectedFood]}</p></div><div className="meal-tip"><Sparkles size={16} /><p><strong>Keep it doable.</strong> Seasonal produce and local staples can make a nourishing meal more affordable.</p></div></div></div>
        <div className="nutrient-heading"><div><span className="eyebrow">KNOW YOUR NUTRIENTS</span><h3>Small nutrients, important work.</h3></div><span className="nutrient-aside">Helpful food sources from our local kitchens</span></div>
        <div className="nutrient-grid">{nutrients.map(({ name, use, sources, icon: Icon, tone }) => <article className="nutrient-card" key={name}><span className={`nutrient-icon ${tone}`}><Icon size={19} /></span><h4>{name}</h4><p>{use}</p><div className="nutrient-sources"><span>FOOD SOURCES</span><strong>{sources}</strong></div><ArrowUpRight className="nutrient-arrow" size={16} /></article>)}</div>
        <div className="wellbeing-row"><div className="wellbeing-card water"><span className="wellbeing-icon"><Droplets size={21} /></span><div><span className="eyebrow">A GENTLE REMINDER</span><h4>Keep water within reach.</h4><p>Sip through the day and pay attention to thirst, heat and activity.</p></div><span className="water-doodle">≈</span></div><div className="wellbeing-card move"><span className="wellbeing-icon"><Sun size={21} /></span><div><span className="eyebrow">MAKE ROOM TO MOVE</span><h4>Find a way to be active.</h4><p>A walk, game or dance can support energy, strength and wellbeing.</p></div><span className="move-spark">✳</span></div><div className="wellbeing-card rest"><span className="wellbeing-icon"><Moon size={20} /></span><div><span className="eyebrow">REST IS PART OF WELLBEING</span><h4>Make room for sleep.</h4><p>A steady wind-down routine can support a calmer everyday rhythm.</p></div><span className="rest-spark">✧</span></div></div>
        <div className="smart-swaps"><div><span className="eyebrow">A SMALL, SMART SWAP</span><h3>Make everyday snacks<br />work a little harder.</h3></div><div className="swap-list"><span>Instead of</span><p><s>Packaged, sugary snacks</s><ArrowRight size={15} /><strong>Fruit, roasted chana or sprouts</strong></p><p><s>Sweetened drinks</s><ArrowRight size={15} /><strong>Water or unsweetened chaas</strong></p></div></div>
        <div className="meal-ideas"><div className="meal-ideas-heading"><span className="eyebrow">AFFORDABLE MEAL INSPIRATION</span><h3>Start with what’s local.</h3><p>Flexible combinations to adapt to seasonal ingredients and what you have at home.</p></div><div className="meal-idea-cards"><article><span className="meal-idea-no">01</span><strong>Millet khichdi</strong><small>Millet + dal + seasonal vegetables</small></article><article><span className="meal-idea-no">02</span><strong>Dal & greens</strong><small>Dal + roti or rice + leafy greens</small></article><article><span className="meal-idea-no">03</span><strong>Sprout chaat</strong><small>Sprouts + chopped vegetables + lemon</small></article></div></div>
      </div>
    </section>

    <section className="activities-section section-pad" id="activities"><div className="wrap"><div className="section-heading split-heading"><div><span className="eyebrow">LEARN, SHARE, PRACTICE</span><h2>Good ideas grow<br /><em>when we do them.</em></h2></div><p>Engaging activities create space to ask questions, try new things and share what works.</p></div><div className="activity-grid">{activities.map(({ title, desc, icon: Icon, tag, color }, i) => <article className="activity-card" key={title}><div className="activity-art"><div className={`activity-icon ${color}`}><Icon size={24} /></div><span className="activity-no">0{i + 1}</span><span className="activity-decoration" /></div><div className="activity-content"><span className="eyebrow">{tag}</span><h3>{title}</h3><p>{desc}</p><span className="activity-link">COMMUNITY ACTIVITY <ArrowUpRight size={13} /></span></div></article>)}</div><div className="activity-bottom"><span><span className="online-dot" /> Made to be shared with the whole community</span><Link to="/survey" className="text-link">Take part in the project <ArrowRight size={16} /></Link></div></div></section>

    <section className="timeline-section section-pad"><div className="wrap"><div className="section-heading split-heading"><div><span className="eyebrow">FIVE WEEKS, ONE SHARED PURPOSE</span><h2>From listening<br /><em>to learning.</em></h2></div><p>A clear rhythm takes the project from preparation to reflection, with the community at every step.</p></div><div className="timeline">{timeline.map(([n, title, description, detail]) => <article className={`timeline-step ${activeWeek === n ? 'active' : ''}`} key={n}><button type="button" className="timeline-marker" aria-label={`Show details for week ${Number(n)}`} aria-pressed={activeWeek === n} onClick={() => setActiveWeek(n)}><span>{n}</span></button><div className="timeline-text"><span className="timeline-week">WEEK {n}</span><h3>{title}</h3><p>{description}</p>{activeWeek === n && <p className="timeline-expanded">{detail}</p>}</div></article>)}</div><div className="timeline-foot"><span><span className="timeline-dot" /> Select a week to explore its activities</span><span>PLAN <ArrowRight size={13} /> LISTEN <ArrowRight size={13} /> ACT <ArrowRight size={13} /> REFLECT</span></div></div></section>

    <section className="documentation-section" id="documentation"><div className="wrap docs-layout"><div className="docs-copy"><span className="eyebrow eyebrow-light">KEEP THE STORY, NOT JUST THE NUMBERS</span><h2>Every effort<br />deserves a record.</h2><p>Coordinators can securely collect activity photographs, attendance, survey analysis, permission letters and the final project report in one place.</p><Link to="/admin" className="button button-light">Coordinator documentation <ArrowUpRight size={16} /></Link></div><div className="docs-list"><div><span className="doc-symbol doc-mint"><HeartPulse size={17} /></span><span><strong>Activity photographs</strong><small>Capture sessions and demonstrations</small></span><span className="doc-status">ADMIN ONLY</span></div><div><span className="doc-symbol doc-orange"><Users size={17} /></span><span><strong>Attendance & survey analysis</strong><small>Keep participation and findings together</small></span><span className="doc-status">ADMIN ONLY</span></div><div><span className="doc-symbol doc-yellow"><ShieldCheck size={17} /></span><span><strong>Permissions & final report</strong><small>Preserve the project record</small></span><span className="doc-status">ADMIN ONLY</span></div></div></div></section>

    <section className="contact-section section-pad" id="contact"><div className="wrap contact-inner"><div className="contact-flower"><span>✳</span></div><span className="eyebrow">ONE GOOD CHOICE CAN INSPIRE ANOTHER</span><h2>Let’s make healthy<br /><em>habits a little more possible.</em></h2><p>Start with a few questions. Come back after the programme. See what we learn, together.</p><div className="contact-actions"><Link to="/survey" className="button button-primary">Take the awareness survey <ArrowRight size={16} /></Link><Link to="/progress" className="text-link">See project progress <ArrowUpRight size={15} /></Link></div><div className="contact-bottom"><span><HeartPulse size={15} /> WELLBEING STARTS WITH A CONVERSATION</span><span className="contact-index">HNA — COMMUNITY PROJECT</span></div></div></section>
  </main>
}
