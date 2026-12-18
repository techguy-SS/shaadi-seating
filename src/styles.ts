export const css = `
@import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora&display=swap');
body { margin:0; min-height:100vh; background:linear-gradient(#fdf4ec 35%, #f3d9b1); color:#6b0f24; font-family:Lora,serif; }
main { max-width:980px; margin:auto; padding:24px 16px; text-align:center; }
h1 { font-family:'Great Vibes',cursive; font-weight:400; font-size:48px; margin:8px; }
input, select, button { font:inherit; padding:12px; border-radius:10px; border:1px solid #d9b56c; }
button, .btn { background:#7a0c22; color:#fff; cursor:pointer; padding:12px 18px; border-radius:10px; border:0; display:inline-block; }
button:disabled { opacity:.6; cursor:wait; }
button.ghost { background:transparent; color:#7a0c22; border:1px solid #7a0c22; }
.row { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; align-items:center; }
.card { background:#fffaf3; border:2px solid #d9b56c; border-radius:18px; padding:18px; margin-top:20px; box-shadow:0 8px 24px #0002; text-align:center; }
.login { max-width:380px; margin:20px auto 0; }
.login form { display:flex; flex-direction:column; gap:10px; }
.details { background:#fbe3df; border-radius:12px; padding:12px; font-size:22px; }
.stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px; margin-top:14px; }
.stat { background:#fbe3df; border-radius:12px; padding:12px; } .stat b { display:block; font-size:28px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:10px; margin-top:14px; text-align:left; }
.tcard { background:#fff; border:1px solid #d9b56c; border-radius:12px; padding:10px; font-size:14px; }
.tcard.res { background:#fff3cd; } .tcard small { display:block; color:#8a6d3b; }
.warn { color:#b00020; text-align:left; } .sms { text-align:left; font-size:14px; padding:6px 0; border-bottom:1px dashed #d9b56c; }
`;
