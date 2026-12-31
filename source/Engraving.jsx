import React from "react";
// Hand-set summits, eroded facets and shaded treeline, drawn once.
function landscape() {
  let seed = 68;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = Math.round;
  const ridge = (points) => {
    let y = [];
    function fract(a, b, l, r) {
      y[a] = l;
      y[b] = r;
      if (b - a < 2) return;
      const m = f((a + b) / 2),
        h = (l + r) / 2 + (random() - 0.5) * Math.pow(b - a, 0.72);
      fract(a, m, l, h);
      fract(m, b, h, r);
    }
    for (let i = 1; i < points.length; i++)
      fract(points[i - 1][0], points[i][0], points[i - 1][1], points[i][1]);
    return y;
  };
  return [
    [
      [0, 119],
      [90, 93],
      [134, 96],
      [226, 44],
      [263, 59],
      [302, 30],
      [350, 68],
      [397, 37],
      [450, 56],
      [545, 8],
      [627, 66],
      [660, 47],
      [727, 87],
      [770, 75],
      [800, 97],
    ],
    [
      [0, 62],
      [67, 90],
      [124, 66],
      [175, 111],
      [231, 88],
      [315, 134],
      [418, 102],
      [459, 123],
      [542, 91],
      [587, 106],
      [693, 49],
      [744, 74],
      [800, 42],
    ],
    [
      [0, 116],
      [115, 147],
      [202, 143],
      [337, 185],
      [452, 152],
      [550, 148],
      [675, 112],
      [800, 104],
    ],
  ].map((points, k) => {
    const y = ridge(points);
    let line = "",
      shade = "",
      trees = "";
    for (let i = 0; i <= 800; i += 2) {
      let h = f(y[i]);
      line += (i ? "L" : "M") + i + " " + h;
      const slope = y[Math.min(800, i + 12)] - y[Math.max(0, i - 12)];
      const len = f((slope > 0 ? 53 : 14) * (0.2 + random()) + k * 9);
      shade +=
        "M" +
        i +
        " " +
        (h + 1) +
        "l" +
        f(-len * (0.26 + random() * 0.55)) +
        " " +
        len;
      if (k === 2 && random() > 0.39) {
        let t = f(
          6 + random() * (9 + Math.pow(Math.abs(i - 400) / 400, 3) * 47),
        );
        trees += "M" + i + " " + h + "v-" + t;
        for (let a = 2; a < t; a += 2) {
          let w = f(a * (0.08 + random() * 0.17));
          trees +=
            "M" + (i - w) + " " + (h - t + a + 3) + "l" + w + " -4 " + w + " 4";
        }
      }
    }
    return (
      <g key={k}>
        <path d={line + "V205H0Z"} fill="var(--bg)" strokeWidth="1.5" />
        <path d={shade} strokeWidth=".85" />
        <path d={trees} strokeWidth="1.35" />
      </g>
    );
  });
}
const layers = landscape();
export default function Engraving() {
  return (
    <svg
      aria-hidden="true"
      className="etch"
      preserveAspectRatio="none" viewBox="0 0 800 200"
      stroke="currentColor"
      fill="none"
    >
      {layers}
    </svg>
  );
}
