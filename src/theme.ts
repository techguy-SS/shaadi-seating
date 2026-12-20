export const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Jost:wght@400;500;600&family=Tiro+Devanagari+Hindi&display=swap');
:root{ --maroon:#7b1230; --maroon-deep:#560b20; --gold:#c8962e; --gold-text:#8a6410; --gold-soft:#ead7a4; --cream:#fbf3e8; --paper:#fffaf1; --ink:#3a0f1c; --muted:#85614f; --line:#e7d3ac; }
*{box-sizing:border-box}
html,body{margin:0}
#root{width:100%!important;max-width:none!important;margin:0!important;border:0!important;display:block!important;min-height:0!important;text-align:left}
h1,h2,h3{letter-spacing:normal}
body{background-color:var(--cream);background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><path d='M28 2 54 28 28 54 2 28Z' fill='none' stroke='%23c8962e' stroke-opacity='.13'/><circle cx='28' cy='28' r='4' fill='none' stroke='%23c8962e' stroke-opacity='.13'/></svg>");color:var(--ink);font-family:'Jost',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.display{font-family:'Cormorant Garamond',Georgia,serif;font-weight:700;color:var(--maroon);line-height:1.02;margin:0}
.hi{font-family:'Tiro Devanagari Hindi','Noto Serif Devanagari',serif}
button{font-family:inherit}

/* ---------- landing / login ---------- */
.hero{position:relative;overflow:hidden;min-height:100vh;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:28px;padding:56px 5vw}
.corner{position:absolute;width:min(32vw,330px);pointer-events:none}
.corner.tl{top:0;left:0}.corner.br{bottom:0;right:0;transform:rotate(180deg)}
.hero-left{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.hero-title{font-size:clamp(42px,6.2vw,80px)}
.hero-hi{font-size:22px;color:var(--gold-text)}
.hero-mandap{width:min(430px,86%);margin-top:10px;opacity:.95}
.hero-right{position:relative;z-index:1;display:flex;justify-content:center}
.divtext{display:flex;align-items:center;gap:16px;width:min(460px,100%);font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600;color:var(--maroon)}
.divtext:before,.divtext:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.divtext:after{transform:scaleX(-1)}
.card-gold{position:relative;width:min(450px,100%);background:rgba(255,250,241,.94);border:1.5px solid var(--gold);border-radius:28px;padding:64px 30px 26px;text-align:center;box-shadow:0 18px 50px rgba(123,18,48,.12),inset 0 0 0 5px rgba(255,250,241,.95),inset 0 0 0 6px var(--gold-soft)}
.badge{position:absolute;left:50%;top:-38px;transform:translateX(-50%);border-radius:50%;background:var(--cream);padding:5px;border:1.5px solid var(--gold);line-height:0}
.card-gold h2{font-size:38px}
.sub{color:var(--muted);margin:6px 0 18px;font-size:17px}
.stack{display:flex;flex-direction:column;gap:12px}
.field{display:flex;align-items:center;gap:12px;background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:0 20px}
.field svg{flex:none;color:var(--maroon)}
.field input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:17px;padding:15px 0;color:var(--ink)}
.field:focus-within{border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,150,46,.2)}
.btn{background:var(--maroon);color:#fff;border:0;border-radius:999px;padding:14px 26px;font-weight:600;font-size:16px;letter-spacing:.04em;cursor:pointer;display:inline-block;text-align:center;transition:background .2s,transform .1s}
.btn:hover{background:var(--maroon-deep)}.btn:active{transform:translateY(1px)}
.btn.wide{width:100%}
.btn.ghost{background:transparent;color:var(--maroon);border:1.5px solid var(--maroon)}
.btn.ghost:hover{background:rgba(123,18,48,.06)}
.btn.small{padding:7px 15px;font-size:13px}
.btn:disabled{opacity:.5;cursor:not-allowed}
.link{background:none;border:0;color:var(--maroon);font-size:16px;font-weight:500;cursor:pointer;padding:6px 10px}
.link:hover{text-decoration:underline}
.adminlink{position:absolute;top:22px;right:5vw;z-index:2;color:var(--maroon);font-size:14px;letter-spacing:.14em;text-transform:uppercase}
.rule{display:flex;align-items:center;gap:12px;margin:18px 0 6px}
.rule:before,.rule:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.rule:after{transform:scaleX(-1)}
.rule i{width:8px;height:8px;background:var(--maroon);transform:rotate(45deg)}
.warn{color:#a0112b;text-align:left;margin:6px 0}
.okmsg{color:var(--gold-text);font-weight:500}

/* ---------- guest result ---------- */
.results{max-width:1100px;margin:0 auto;padding:10px 16px 64px;display:flex;flex-direction:column;gap:22px}
.welcome{background:var(--paper);border:1.5px solid var(--gold);border-radius:24px;padding:26px;text-align:center;box-shadow:0 10px 36px rgba(123,18,48,.1)}
.welcome h3{font-size:40px;margin:2px 0 12px}
.seatline{display:inline-block;font-family:'Cormorant Garamond',serif;font-weight:700;font-size:34px;color:var(--maroon);background:#fbe6df;border-radius:16px;padding:8px 28px}
.sechead{text-align:center}
.sechead .display{font-size:34px}

/* ---------- admin ---------- */
.admin-bar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding:12px 5vw;background:var(--maroon);color:#fbeed0;border-bottom:3px solid var(--gold)}
.admin-bar .brand{display:flex;align-items:center;gap:14px}
.admin-bar .display{color:#fbeed0;font-size:30px}
.admin-bar .who{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:15px}
.admin-bar .btn.ghost{color:#fbeed0;border-color:#e8cf94}
.admin{max-width:1180px;margin:0 auto;padding:26px 16px 70px;display:flex;flex-direction:column;gap:22px}
.panel{background:rgba(255,250,241,.96);border:1.5px solid var(--gold-soft);border-radius:22px;padding:24px 26px;box-shadow:0 8px 30px rgba(123,18,48,.07)}
.h-sec{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:32px;color:var(--maroon);margin:0 0 6px;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.h-sec .hi{font-size:17px;font-weight:400;color:var(--gold-text)}
.hint{color:var(--muted);margin:8px 0;font-size:15px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
.stat{background:var(--paper);border:1.5px solid var(--gold-soft);border-radius:20px;padding:18px 20px;text-align:center;position:relative}
.stat:before{content:'';position:absolute;inset:5px;border:1px solid var(--gold-soft);border-radius:15px;pointer-events:none}
.stat b{display:block;font-family:'Cormorant Garamond',serif;font-size:50px;line-height:1;color:var(--maroon)}
.stat span{color:var(--muted);font-size:15px}
.form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end;text-align:left;margin-top:10px}
.form-grid label{display:flex;flex-direction:column;gap:5px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.inp{font:inherit;font-size:16px;padding:11px 14px;border-radius:12px;border:1.5px solid var(--line);background:#fff;color:var(--ink);width:100%;letter-spacing:0;text-transform:none}
.inp:focus{outline:0;border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,150,46,.2)}
.late{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px dashed var(--line);text-align:left}
.chip{display:inline-block;border:1px solid var(--gold);color:#7a5410;border-radius:999px;padding:2px 11px;font-size:12px;margin:0 6px 4px 0;letter-spacing:.05em}
.detail{background:#fff;border:1.5px solid var(--line);border-radius:16px;padding:18px 20px;text-align:left;margin-top:14px}
.detail h3{font-size:30px;margin-bottom:6px}
.fam{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 16px;padding:9px 0;border-bottom:1px dashed var(--line)}
.fam:last-child{border-bottom:0}
.dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:8px;vertical-align:middle}
.sms{text-align:left;font-size:14.5px;padding:8px 0;border-bottom:1px dashed var(--line)}

/* ---------- hall plan ---------- */
.hall-wrap{overflow-x:auto;border-radius:22px;margin-top:10px}
.hall{display:block;width:100%;min-width:760px;height:auto}
.hall text{font-family:'Jost',sans-serif}
.hall .tno{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:17px;fill:#3a0f1c}
.hall .ttag{font-family:'Tiro Devanagari Hindi',serif;font-size:10px;fill:#85614f}
.hall .lbl{font-size:10.5px;letter-spacing:.22em;fill:#8a6410}
.hall .lbl .hi{font-family:'Tiro Devanagari Hindi',serif;font-size:12px;letter-spacing:0}
.tbl.clickable{cursor:pointer;outline:none}
.tbl.clickable:hover circle:first-of-type,.tbl.clickable:focus-visible circle:first-of-type{stroke-width:2.6}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{transform:scale(.94);opacity:.95}50%{transform:scale(1.06);opacity:.5}}
@media (prefers-reduced-motion:reduce){.pulse{animation:none}}
.legend{display:flex;flex-wrap:wrap;gap:6px 24px;margin-top:14px;font-size:14px;color:var(--muted)}
.legend>div{display:flex;align-items:center;gap:8px}
.heatbar{width:110px;height:10px;border-radius:6px;background:linear-gradient(90deg,#d3dde9,#f7ead4,#f2b45a);border:1px solid var(--line)}

@media (max-width:860px){
  .hero{grid-template-columns:1fr;padding-top:100px;gap:36px}
  .corner{width:42vw}
  .hero-mandap{width:min(320px,80%)}
}
`;
