// the plan card's backdrop, shared by the purchase page and the account menu: shade for readable text,
// and drifting woven lines. The parent is relative, clipped and carries the plan gradient (to-bl)
export default function PlanBackdrop() {
  return <>
    <i aria-hidden className="absolute inset-0 bg-gradient-to-l from-black/40 via-black/25 to-black/10" />
    {/* the light end of the gradient, darkened so the white text on it stays readable */}
    <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,.44),rgba(0,0,0,.4)_18%,transparent_60%)]" />
    <svg aria-hidden className="plan-weave pointer-events-none absolute inset-y-0 left-0 h-full w-3/5" preserveAspectRatio="xMinYMid slice" viewBox="0 0 420 100" fill="none" stroke="#fff" strokeWidth="1">
      {Array.from({ length: 13 }, (_, n) => <path key={n} opacity={.5 - n * .025} d={`M-60 ${-20 + n * 11} C 40 ${-50 + n * 14}, 110 ${60 + n * 6}, 210 ${10 + n * 9} S 380 ${-30 + n * 13}, 480 ${30 + n * 8}`} />)}
    </svg>
  </>
}
