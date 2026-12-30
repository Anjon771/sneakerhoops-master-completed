// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Every step is one shot: the ball flies, drops through the net and counts
  const kicks = [...document.querySelectorAll(".kicks img")], from = [0.02, 0.27, 0.53, 0.79];
  function scene(p) {
    let n = 0; from.forEach((s, i) => { if (p >= s - 0.02) n = i; });
    const t = part(p, from[n], from[n] + 0.1), f = part(p, from[n] + 0.1, from[n] + 0.17), x = 130 + 311 * t, y = f ? 246 + 266 * f * f : 400 - 154 * t - Math.sin(t * Math.PI) * 260;
    $("ball").setAttribute("transform", `translate(${x} ${y}) rotate(${p * 2200})`); $("net").setAttribute("transform", `translate(0 ${-40 * Math.sin(f * Math.PI)}) scale(1 ${1 + Math.sin(f * Math.PI) * 0.16})`);
    let l = ""; for (let i = 0; i <= Math.round(t * 24); i++) { const u = i / 24; l += (i ? "L" : "M") + (130 + 311 * u) + " " + (400 - 154 * u - Math.sin(u * Math.PI) * 260); } $("path").setAttribute("d", l); $("path").style.opacity = 1 - f;
    kicks.forEach((k, i) => { k.style.opacity = i === n ? 1 : 0; k.style.transform = `translateY(${-Math.sin(Math.min(1, t * 1.6) * Math.PI) * 34}%) rotate(${-Math.sin(t * Math.PI) * 10}deg)`; });
    $("pts").textContent = from.filter((s) => p >= s + 0.12).length * 3; $("clock").textContent = `0:${String(Math.round(24 - p * 24)).padStart(2, 0)}`;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
