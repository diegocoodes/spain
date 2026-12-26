export function Luma({
  mood = 'welcome',
  className = '',
}: {
  mood?: 'welcome' | 'correct' | 'encourage' | 'completed' | 'review' | 'achievement' | 'empty';
  className?: string;
}) {
  const happy = ['correct', 'completed', 'achievement'].includes(mood);
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      role="img"
      aria-label={`Luma, a capivara: ${mood}`}
    >
      <ellipse cx="123" cy="218" rx="74" ry="9" fill="#dfd4c4" />
      <path d="M153 103q45-10 43 44l-6 42-37 2" fill="#b49bdc" stroke="#624d78" strokeWidth="3" />
      <path
        d="M61 121q-22 39-5 79l22 10 19-7 51 3 21-15-7-75"
        fill="#c9a47b"
        stroke="#73543c"
        strokeWidth="3"
      />
      <ellipse cx="80" cy="59" rx="17" ry="22" fill="#b68b64" stroke="#73543c" strokeWidth="3" />
      <ellipse cx="157" cy="57" rx="17" ry="21" fill="#b68b64" stroke="#73543c" strokeWidth="3" />
      <path
        d="M62 75q11-35 66-30 45 1 52 43l-1 33q-8 27-59 27-62-1-66-27V94q0-12 8-19Z"
        fill="#d6b18a"
        stroke="#73543c"
        strokeWidth="3"
      />
      <path d="M72 102q-15-1-15 15 1 19 29 18h39q13-3 12-17-1-17-24-16Z" fill="#e5c6a4" />
      <ellipse cx="65" cy="112" rx="6" ry="4" fill="#624733" />
      {happy ? (
        <>
          <path
            d="M96 88q7-9 14 0M145 88q7-9 14 0"
            fill="none"
            stroke="#4e392d"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M106 119q13 15 25-1" fill="#885847" stroke="#624733" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle cx="103" cy="87" r="4" fill="#4e392d" />
          <circle cx="153" cy="87" r="4" fill="#4e392d" />
          <path d="M111 119q7 6 14 0" stroke="#624733" fill="none" strokeWidth="2.5" />
        </>
      )}
      <ellipse cx="91" cy="104" rx="9" ry="4" fill="#dea095" />
      <ellipse cx="160" cy="103" rx="9" ry="4" fill="#dea095" />
      <g transform="rotate(-10 126 173)">
        <rect
          x="92"
          y="145"
          width="59"
          height="64"
          rx="4"
          fill="#fff8e9"
          stroke="#7252b5"
          strokeWidth="3"
        />
        <path d="M103 146v62M112 163h28m-28 10h28m-28 10h21" stroke="#c9b8e5" strokeWidth="2" />
        <path d="M90 154h7m-7 12h7m-7 12h7m-7 12h7" stroke="#7252b5" strokeWidth="3" />
      </g>
      <path
        d="M70 161q6-12 19-1l15 17q4 13-7 15-7-1-27-31M160 158q9-5 13 5l-17 27q-8 5-14-2-3-5 2-12Z"
        fill="#c9a47b"
        stroke="#73543c"
        strokeWidth="3"
      />
      {happy && <path d="m199 43 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#dcae45" />}
    </svg>
  );
}
