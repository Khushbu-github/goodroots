export function FoodIllustration() {
  return <div className="food-art" aria-label="Illustration of a colourful balanced meal" role="img">
    <div className="art-sun" />
    <svg className="art-leaf art-leaf-one" viewBox="0 0 110 110" fill="none" aria-hidden="true"><path d="M93 14C42 11 17 34 20 69c3 29 42 40 62 15 12-15 12-45 11-70Z" fill="#85B77A"/><path d="M19 94c20-30 38-45 66-69" stroke="#376E50" strokeWidth="3" strokeLinecap="round"/><path d="M45 62c-2-11-8-17-18-20M63 47c7 0 15 3 20 8" stroke="#376E50" strokeWidth="2.5" strokeLinecap="round"/></svg>
    <svg className="art-leaf art-leaf-two" viewBox="0 0 110 110" fill="none" aria-hidden="true"><path d="M83 17C40 19 17 40 20 69c3 25 36 32 54 13 11-12 10-40 9-65Z" fill="#D5B647"/><path d="M19 91c17-25 33-39 59-61" stroke="#967C27" strokeWidth="3" strokeLinecap="round"/></svg>
    <div className="meal-shadow" />
    <div className="meal-plate"><div className="plate-ring">
      <div className="plate-food food-rice"><span /><span /><span /><span /><span /><span /><span /></div>
      <div className="plate-food food-greens"><i /><i /><i /><i /><i /><i /></div>
      <div className="plate-food food-dal"><b /><b /><b /><b /><b /></div>
      <div className="plate-food food-carrot"><i /><i /><i /><i /></div>
      <div className="plate-divider divide-one" /><div className="plate-divider divide-two" />
    </div></div>
    <div className="art-note note-top"><span className="note-dot dot-green" /> Local & nourishing</div>
    <div className="art-note note-bottom"><span className="note-dot dot-orange" /> A little of everything</div>
    <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✳</span>
  </div>
}
