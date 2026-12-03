import type { PartId } from "@/lib/pc";

function Fan({ cx, cy, r, on }: { cx: number; cy: number; r: number; on: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0a0e19" stroke={on ? "#6fb1ff" : "#3b4a72"} strokeWidth={2.5} />
      <g className={on ? "fan fan-on" : "fan"} style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={`M${cx} ${cy}q${r * 0.55} ${-r * 0.2} ${r * 0.45} ${-r * 0.72}q${-r * 0.45} ${r * 0.08} ${-r * 0.45} ${r * 0.72}Z`} fill={on ? "#2f6bff" : "#27345a"} transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.2} fill="#cfe0ff" />
    </g>
  );
}

/** Side view of the case. Each part appears when it is installed. */
export function PcCase({ installed, on }: { installed: PartId[]; on: boolean }) {
  const has = (id: PartId) => installed.includes(id);
  const glow = on ? "#6fb1ff" : "#3b4a72";
  return (
    <svg viewBox="0 0 400 420" className="h-auto w-full" role="img" aria-label={`PC case with ${installed.length} of 8 parts installed${on ? ", powered on" : ""}`}>
      <rect x="6" y="6" width="388" height="408" rx="22" fill="#080b13" stroke={on ? "#2f6bff" : "#26324f"} strokeWidth="2" />
      <rect x="20" y="320" width="360" height="80" rx="10" fill="#0c101c" stroke="#1d2640" />
      {[70, 160, 250, 340].map((y) => <Fan key={y} cx={356} cy={y - 14} r={22} on={on} />)}

      {!has("motherboard") && <rect x="34" y="30" width="270" height="276" rx="10" fill="none" stroke="#33436b" strokeDasharray="7 7" />}
      {has("motherboard") && (
        <g className="part-in">
          <rect x="34" y="30" width="270" height="276" rx="10" fill="#101a36" stroke="#3b5aa8" />
          <path d="M50 190H120L140 210H288M50 205H110L130 225H288M200 44V70L225 95H288" fill="none" stroke={glow} strokeOpacity=".45" strokeWidth="1.5" />
          <rect x="44" y="42" width="30" height="118" rx="4" fill="#1b2850" />
          <rect x="96" y="62" width="100" height="100" rx="6" fill="#0a0e19" stroke="#4a5f99" strokeDasharray="4 4" />
          {[218, 236, 254, 272].map((x) => <rect key={x} x={x} y="52" width="9" height="124" rx="2" fill="#0a0e19" />)}
        </g>
      )}
      {has("cpu") && (
        <g className="part-in">
          <rect x="108" y="74" width="76" height="76" rx="6" fill="#b9c6e4" />
          <rect x="122" y="88" width="48" height="48" rx="4" fill="#7f90bb" />
          <path d="M112 78h12l-12 12Z" fill="#ffd36b" />
        </g>
      )}
      {has("cooler") && (
        <g className="part-in">
          <rect x="88" y="54" width="116" height="116" rx="16" fill="#151d33" stroke="#4a5f99" />
          <Fan cx={146} cy={112} r={48} on={on} />
        </g>
      )}
      {has("ram") && (
        <g className="part-in">
          {[218, 254].map((x) => (
            <g key={x}>
              <rect x={x - 1} y="52" width="11" height="124" rx="3" fill="#22305a" />
              <rect x={x - 1} y="52" width="11" height="12" rx="3" fill={on ? "#9cc6ff" : "#4a5f99"} />
            </g>
          ))}
        </g>
      )}
      {has("storage") && (
        <g className="part-in">
          <rect x="92" y="184" width="118" height="20" rx="4" fill="#1f6f63" />
          {[102, 130, 158].map((x) => <rect key={x} x={x} y="188" width="22" height="12" rx="2" fill="#0a0e19" />)}
          <circle cx="198" cy="194" r="3" className={on ? "blink" : undefined} fill={on ? "#8dffcf" : "#355"} />
        </g>
      )}
      {has("gpu") && (
        <g className="part-in">
          <rect x="30" y="222" width="286" height="74" rx="10" fill="#18223d" stroke={glow} />
          <Fan cx={112} cy={259} r={28} on={on} />
          <Fan cx={196} cy={259} r={28} on={on} />
          <rect x="244" y="246" width="56" height="8" rx="4" fill={on ? "#6fb1ff" : "#33436b"} />
          <rect x="244" y="264" width="36" height="8" rx="4" fill="#33436b" />
        </g>
      )}
      {!has("psu") && <rect x="34" y="330" width="150" height="62" rx="8" fill="none" stroke="#33436b" strokeDasharray="7 7" />}
      {has("psu") && (
        <g className="part-in">
          <rect x="34" y="330" width="150" height="62" rx="8" fill="#1a2238" stroke="#4a5f99" />
          <Fan cx={72} cy={361} r={23} on={on} />
          <path d="M110 348h58M110 361h58M110 374h58" stroke="#3b4a72" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {has("cables") && (
        <g fill="none" strokeLinecap="round" strokeWidth="6" stroke={on ? "#2f6bff" : "#4a5f99"}>
          <path className="cable" pathLength={1} d="M184 348C260 340 330 300 322 190C320 160 310 150 298 150" />
          <path className="cable" pathLength={1} d="M184 372C250 372 292 340 290 296" />
        </g>
      )}
    </svg>
  );
}
