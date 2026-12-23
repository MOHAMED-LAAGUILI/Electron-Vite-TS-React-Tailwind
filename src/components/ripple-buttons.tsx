import { ArrowRight, ArrowUp, ArrowUpRight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RippleButtonShader } from "@/components/ui/ripple-button-shader";

// The six looks that Magic UI (MIT) publishes for this button, with their own colors on purpose.

const PRISM = `
vec3 spectrum(float x) {
  return exp(-pow((x - vec3(.76, .5, .24)) * 3.6, vec3(2)));
}

vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float rim = edge(p);
  float lens = ring(p, 8., -8.) - ring(p, 8., 8.);

  // Black glass that splits light along its lower edge.
  float bent = y + lens * .2;
  vec3 c = mix(vec3(.17, .17, .2), vec3(.035, .035, .05), smoothstep(0., .5, bent));
  c *= bent < .46 ? 1. : .55;
  vec3 light = .28 + spectrum(clamp(p.x / size.x + lens * .06, 0., 1.));
  c += light * exp(-rim * .8) * smoothstep(.45, 1., y) * 1.3;
  c += light * exp(-rim / 7.) * smoothstep(.4, 1., y) * .5;
  c += exp(-abs(rim - .8) * 1.6) * (1. - smoothstep(0., .55, y)) * .6;

  // Red leads the wave and blue trails it, around a white crest.
  vec3 light_wave = vec3(ring(p, 6., 5.), ring(p, 6.), ring(p, 6., -5.));
  light_wave += .8 * ring(p, 2.) + vec3(.22, .16, .52) * wake(p, 28.);
  return c + light_wave * mix(1., .6, label(p));
}
`;

const MERCURY = `
float studio(float up) {
  float tone = mix(.1, .82, smoothstep(-.75, -.1, up));
  tone = mix(tone, .98, smoothstep(-.05, .2, up));
  tone = mix(tone, .5, smoothstep(.35, .62, up));
  tone = mix(tone, 1.06, smoothstep(.7, .8, up));
  return mix(tone, .72, smoothstep(.9, 1., up));
}

vec3 surface(vec2 p) {
  // A slow swell keeps the metal liquid at rest.
  float a = cos(p.x * .045 + p.y * .07), b = cos(p.x * .03 - p.y * .11 + .6);
  vec3 n = normal(p, 13., 2.4);
  n = normalize(n - vec3(.036 * a + .024 * b, .056 * a - .088 * b, 0));

  // Each color bends a little differently in the reflected studio light.
  float up = -2. * n.z * n.y - .5 * n.x;
  vec3 c = vec3(studio(up), studio(up + .02), studio(up + .045));
  c *= mix(vec3(1.02, 1., .97), vec3(.93, .98, 1.06), smoothstep(-.5, .5, up));
  return mix(c, max(c, .7), label(p));
}
`;

const EMBER = `
vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float grain = .6 * noise(p * .06) + .3 * noise(p * .14) + .1 * noise(p * .35);

  // Embers glow under the lower edge.
  vec2 core = (p / size - vec2(.5, 1.15)) * vec2(1.5, 1.6);
  float heat = 1.05 * exp(-2. * dot(core, core)) * (.55 + .75 * grain);
  heat += .4 * exp(-edge(p) / 1.2) * smoothstep(.2, 1., y);

  // The grain breaks the heat front into a ragged flame.
  vec2 q = p + 12. * (grain - .5);
  heat += (.8 * ring(q, 3.8) + wake(q, 30.) * (.3 + .6 * grain)) * mix(1., .45, label(p));

  heat = 1.4 * (1. - exp(-heat * 1.05));
  vec3 c = vec3(.075, .04, .035);
  c += vec3(1.25, .3, .05) * smoothstep(0., .75, heat) * heat;
  c += vec3(.3, .62, .3) * smoothstep(.55, 1.3, heat);
  return c + vec3(.35, .28, .23) * exp(-abs(edge(p) - .7) * 1.8) * (1. - smoothstep(0., .5, y));
}
`;

const CONTOUR = `
float line(float phase) {
  float width = fwidth(phase);
  return 1. - smoothstep(.1, .1 + width, abs(fract(phase) - .5));
}

vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float w = wave(p, 31.);

  // Engraved lines follow the edge, and the wave pushes them apart.
  vec2 q = max(abs(p - size / 2.) - vec2(size.x - size.y, 0) / 2., 0.);
  float depth = size.y / 2. - pow(pow(q.x, 3.) + pow(q.y, 3.), 1. / 3.);
  float lines = line(depth / 3.25 + 1.3 * w);
  float angle = atan(p.y - size.y * .5, (p.x - size.x * .5) * .3);
  lines *= (.55 + .45 * cos(angle * 4. + 1.2)) * mix(1., .16, label(p));

  vec3 c = mix(vec3(.05, .4, .29), vec3(.02, .2, .15), y);
  c += vec3(.35, .95, .7) * lines * (.5 + max(w, 0.));
  c += vec3(.3, .9, .65) * (.2 * max(w, 0.) + .16 * ring(p, 7.));
  return c + vec3(.41, .55, .5) * exp(-abs(edge(p) - .7) * 1.8) * (1. - smoothstep(0., .7, y));
}
`;

const LIQUID = `
vec3 surface(vec2 p) {
  vec3 n = normal(p, 15., 4.6);
  vec2 q = (p + n.xy * 18.) / size; // The surface refracts the color below it.
  float rim = edge(p);
  float open = 1. - label(p);

  vec3 c = mix(vec3(.2, .36, 1.), vec3(.03, .07, .72), smoothstep(.1, .6, q.y));
  c = mix(c, vec3(.2, .66, 1.), smoothstep(.62, 1.25, q.y + .12 * sin(q.x * 5.)));

  // Light gathers in the crest and in the pool behind it.
  c += vec3(.2, .55, 1.) * max(wave(p, 20.), 0.) * mix(.3, .6, open);
  c += mix(vec3(.1, .22, .5), vec3(.35, .6, .6), open) * ring(p, 3.) + vec3(.02, .12, .2) * wake(p, 40.);

  float sky = max(dot(n, normalize(vec3(-.25, -.8, .55))), 0.);
  c += vec3(.72, .83, .9) * smoothstep(.8, .99, sky) * smoothstep(1.5, 3.5, rim) * mix(.25, 1., open);
  c += vec3(.44, .6, .8) * exp(-abs(rim - .7) * 1.6) * (1. - p.y / size.y);
  float bounce = max(dot(n, normalize(vec3(.2, .8, .5))), 0.);
  return c + vec3(.2, .4, .5) * pow(bounce, 6.);
}
`;

const MATRIX = `
const float PITCH = 5.;

vec3 surface(vec2 p) {
  vec2 margin = mod(size, PITCH) / 2.;
  vec2 cell = floor((p - margin) / PITCH);
  vec2 led = (cell + .5) * PITCH + margin;
  float dim = mix(1., .22, label(led));

  // At rest the columns stand like a level meter, tallest at the sides.
  float side = pow(abs(led.x / size.x - .5) * 2., 1.5);
  float level = .22 + .5 * side * (.45 + .55 * noise(vec2(cell.x * .45, 3))) + .16 * noise(vec2(cell.x, 7));
  float above = level - 1. + led.y / size.y;
  float lit = smoothstep(-.06, .06, above);
  float peak = lit * (1. - smoothstep(0., .22, above));

  float front = min(ring(led, 7.), 1.);
  float trail = wake(led, 34.) * (.5 + .5 * noise(cell + 9.));
  float glow = min(front + trail * .6, 1.4);

  vec3 tint = mix(vec3(.44, .2, 1.), vec3(1., .4, .86), clamp(peak + trail * 1.4, 0., 1.));
  tint = mix(tint, vec3(1., .95, 1.), front);
  float radius = min(.85 + .75 * lit + 1.25 * glow, 2.2);
  float bulb = 1. - smoothstep(-.35, .35, distance(p, led) - radius);
  bulb *= step(2.4, edge(led)) * min(.28 + .75 * lit + 1.6 * glow, 1.5);

  vec3 c = mix(vec3(.06, .05, .08), vec3(.028, .018, .045), p.y / size.y);
  c += vec3(.24, .06, .55) * (.45 * pow(p.y / size.y, 3.) + .35 * glow * dim);
  return c + tint * bulb * dim;
}
`;

export function RippleButtons() {
   const { t } = useTranslation();
   return (
      <div className="flex flex-wrap gap-x-5 gap-y-6">
         <RippleButtonShader
            type="button"
            shader={PRISM}
            className="group h-[52px] w-[172px] max-w-full rounded-full border-0 bg-[#0b0b0f] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[0_1px_1px_#0005,0_14px_26px_-12px_#7a4dff99,-26px_12px_24px_-18px_#19d3ff80,26px_12px_24px_-18px_#ff4d8d80] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_1px_3px_#000a] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            <span className="flex items-center gap-2">
               {t("buttons.send")}
               <ArrowUpRight
                  aria-hidden="true"
                  size={17}
                  strokeWidth={2.4}
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
               />
            </span>
         </RippleButtonShader>
         <RippleButtonShader
            type="button"
            shader={MERCURY}
            className="h-[54px] w-[180px] max-w-full rounded-full border-0 bg-linear-to-b from-white to-[#aab0bb] p-0 text-[15px] font-semibold tracking-tight text-[#0c0f16] shadow-[0_0_0_1px_#2b303b59,0_2px_3px_#0f172a40,0_14px_22px_-10px_#0f172a73] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            {t("buttons.getStarted")}
         </RippleButtonShader>
         <RippleButtonShader
            type="button"
            shader={EMBER}
            className="h-[52px] w-[176px] max-w-full rounded-[16px] border-0 bg-[linear-gradient(#1c0f0c,#3a0f04)] p-0 text-[15px] font-semibold tracking-tight text-[#fff4e8] shadow-[0_1px_2px_#2a0a0088,0_14px_26px_-10px_#ff5a1fa6] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_0_3px_#1a0500,0_1px_4px_#1a0500] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            <span className="flex items-center gap-2">
               <Zap
                  aria-hidden="true"
                  size={16}
                  fill="currentColor"
               />
               {t("buttons.runAgent")}
            </span>
         </RippleButtonShader>
         <RippleButtonShader
            type="button"
            shader={CONTOUR}
            className="h-[52px] w-[200px] max-w-full rounded-[16px] border-0 bg-[#0b4a37] p-0 text-[15px] font-semibold tracking-tight text-[#f3fff9] shadow-[0_1px_2px_#04271c66,0_14px_24px_-10px_#0b7a5599] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_0_4px_#063a2a,0_0_8px_#063a2a] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            {t("buttons.pay")}
         </RippleButtonShader>
         <RippleButtonShader
            type="button"
            shader={LIQUID}
            className="group h-[54px] w-[188px] max-w-full rounded-full border-0 bg-linear-to-b from-[#3b66ff] to-[#0a1fc4] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[0_1px_2px_#0a1a8066,0_14px_26px_-10px_#1d4bffb3] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_1px_2px_#04127a99] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            <span className="flex items-center gap-2">
               {t("buttons.continue")}
               <ArrowRight
                  aria-hidden="true"
                  size={17}
                  strokeWidth={2.4}
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
               />
            </span>
         </RippleButtonShader>
         <RippleButtonShader
            type="button"
            shader={MATRIX}
            className="group h-[52px] w-[184px] max-w-full rounded-[14px] border-0 bg-[#0a0710] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[inset_0_0_0_1px_#ffffff1f,0_0_0_1px_#05060a,0_1px_2px_#0006,0_12px_24px_-10px_#8b3dff99] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
         >
            <span className="flex items-center gap-2">
               {t("buttons.deploy")}
               <ArrowUp
                  aria-hidden="true"
                  size={16}
                  strokeWidth={2.5}
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
               />
            </span>
         </RippleButtonShader>
      </div>
   );
}
