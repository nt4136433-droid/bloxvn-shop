/* Original vector artwork. No image request or animation needed. */
export default function Scene() {
  return <svg className="tg-scene" aria-hidden="true" viewBox="0 0 730 280" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <linearGradient id="tg-sky" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#691736"/><stop offset=".47" stopColor="#da4136"/><stop offset=".8" stopColor="#ff9961"/><stop offset="1" stopColor="#811c3f"/>
      </linearGradient>
      <linearGradient id="tg-sail" x1="0" y1="0" x2="1" y2=".3">
        <stop stopColor="#68102e"/><stop offset=".7" stopColor="#b11e32"/><stop offset="1" stopColor="#e73c2a"/>
      </linearGradient>
      <pattern id="tg-stars" width="127" height="77" patternUnits="userSpaceOnUse"><circle cx="5" cy="10" r="1" fill="#fff8c3"/><circle cx="97" cy="33" r="1.5" fill="#ffc482"/><path d="M51 14l1.3 4 4 1-4 1-1.3 4-1-4-4-1 4-1Z" fill="#ffdda0"/></pattern>
      <g id="tg-boat">
        <path d="M-126 14L122 -9 86 22 58 30-75 32-113 25Z" fill="#2b1027"/>
        <path d="M-115 15Q-15 28 123 -11L150 -23M-107 22Q7 37 109 0" fill="none" stroke="#ffb655" strokeWidth="2.6"/>
        <path d="M-12 15V-163M58 11V-118M-83 15V-100" stroke="#361128" strokeWidth="4"/>
        <path d="M-12-164Q-34-175-62-157L-42-155-54-149Q-31-158-12-154M58-118l-31 5 31 4" fill="#56102d"/>
        <path d="M-119 13L-12-153 132-14M-88 10L57-108 112-8" fill="none" stroke="#541226" strokeWidth="1.3"/>
        {[[0,0,1],[67,4,.74],[-72,12,.64]].map(([x,y,s],i)=><g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-43-125L-7-149Q43-97 40-8L-62 3Q-43-43-43-125Z" fill="url(#tg-sail)" stroke="#45102a" strokeWidth="3"/>
          {Array.from({length:6},(_,j)=><path key={j} d={`M${-43-j*j*.45} ${-112+j*19}L${7+j*10-j*j*.72} ${-127+j*20}`} stroke="#5c1028" strokeWidth="2"/>)}
        </g>)}
        <path d="M-105 9L-83-2-67 9M-114 21L-114 4-54 4-54 22" fill="#32102b"/>
        <path d="M-99 11h34M-18 22h57" stroke="#ffb456" strokeWidth="4" strokeDasharray="4 5"/>
      </g>
    </defs>
    <path fill="url(#tg-sky)" d="M0 0H730V280H0Z"/><path fill="url(#tg-stars)" d="M0 0H730V150H0Z" opacity=".65"/>
    <circle cx="511" cy="123" r="112" fill="#ffb75b" opacity=".25"/><circle cx="511" cy="123" r="99" fill="#ffdf88"/>
    <path d="M331 73h142l-43-6-20-8-50 10ZM568 95h159l-62-6-29-13-23 11Z" fill="#ffad67"/>
    <path d="M0 178L140 145 238 171 318 112 355 140 415 156 540 180 604 142 620 153 711 101 730 112V225H0Z" fill="#ad3540"/>
    <path d="M0 200L245 155 285 168 324 149 386 190 588 192 653 138 681 130 693 83 719 59 730 63V246H0Z" fill="#701c39"/>
    <path d="M0 202Q270 207 490 200T730 196V280H0Z" fill="#ca3e3e"/>
    <path d="M395 207h224l-35 5-180 2 43 5H321l160 7 118-9-203 30h170L338 265l124-29-146-7Z" fill="#ff9859"/>
    <g fill="none" stroke="#3a0b26" strokeWidth="2.4" strokeLinecap="round"><path d="M319 87q7-3 12 4 5-7 13-6M364 56q6-4 12 3 4-9 15-10M615 51q5-4 9 2 4-6 11-6"/></g>
    <use href="#tg-boat" transform="translate(498 194) rotate(-5)"/>
    <path d="M0 225Q139 173 310 228T730 214V280H0Z" fill="#731733"/>
    <path d="M0 251Q135 209 303 250T625 234Q683 215 730 227V280H0Z" fill="#361126"/>
    <path d="M266 236Q383 274 454 247M542 250Q686 211 713 217M292 251Q364 283 439 271" stroke="#f16b44" fill="none" strokeWidth="2"/>
  </svg>
}
