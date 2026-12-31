/* Premium design: admin panel, batches, chat. Only styling, no feature changes. */
(function () {
  var s = document.createElement('style');
  s.textContent = [
    ':root{--pc:#fff;--pl:#FFE7D7;--pt:#2A1A10}',
    ':root[data-theme=dark]{--pc:#241D18;--pl:#3D332C;--pt:#FFE8D9}',
    'main{font-family:Montserrat,system-ui,sans-serif}',
    /* admin */
    '.ahead{background:linear-gradient(135deg,#C2410C,#EA580C)!important;color:#fff!important;border-radius:22px!important;padding:22px!important;border-bottom:4px solid #FFE3C2;box-shadow:0 12px 28px rgba(194,65,12,.28);margin-bottom:16px}',
    '.ahead small{display:block;color:#FFE3C2;font-weight:800;letter-spacing:2.5px}.ahead b{display:block;font-size:24px;margin:6px 0}.ahead span{opacity:.75;font-size:13px}',
    '.ap-menu h4{margin:20px 2px 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C2410C}',
    '.ap-grid{display:grid!important;grid-template-columns:1fr 1fr;gap:12px!important}',
    '.ap-grid button{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin:0!important;padding:16px!important;background:var(--pc)!important;color:var(--pt)!important;border:1px solid var(--pl)!important;border-radius:18px!important;box-shadow:0 6px 18px rgba(194,65,12,.08);text-align:left}',
    '.ap-grid i{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#C2410C,#EA580C);font-style:normal;font-size:22px}',
    '.ap-grid span{font-weight:700;font-size:13px}',
    '.ap-grid em{position:absolute;top:12px;right:12px;background:#DC2626;color:#fff;border-radius:20px;padding:3px 9px;font-style:normal;font-size:12px;font-weight:800}.ap-grid em[hidden]{display:none}',
    '.ap-back{background:#C2410C!important;color:#FFE3C2!important;border-radius:30px!important}.ap-back[hidden]{display:none}',
    '.stats>*{border:1px solid var(--pl);border-radius:16px;box-shadow:0 6px 16px rgba(194,65,12,.07)}',
    'details.row{background:var(--pc);border:1px solid var(--pl);border-radius:16px;padding:14px;margin-bottom:10px}details.row summary{font-weight:700}',
    /* cards, forms, buttons */
    'main .card{border-radius:18px;border-color:var(--pl);box-shadow:0 6px 18px rgba(194,65,12,.07)}',
    'main input,main select,main textarea{border-radius:14px;padding:14px}',
    'main input:focus,main select:focus,main textarea:focus{outline:2px solid #FFE3C2;outline-offset:1px}',
    'main button:not(.alt):not(.more):not(.outline):not(.pick):not(.tb button),main a.btn{background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff;border-radius:30px;box-shadow:0 6px 14px rgba(194,65,12,.22)}',
    /* batches */
    '.bc{overflow:hidden;border-top:3px solid #FFE3C2!important}.bc .cover{border-radius:14px;background:linear-gradient(135deg,#C2410C,#EA580C);color:#FFE3C2}',
    '.tb button.on{background:#C2410C!important;border-color:#C2410C!important;color:#FFE3C2!important}',
    /* chat */
    '.clog{background:var(--pc);border:1px solid var(--pl);border-radius:20px;padding:14px}',
    '.msg>span{border-radius:18px 18px 18px 4px}.msg.mine>span{background:linear-gradient(135deg,#C2410C,#EA580C)!important;color:#fff!important;border-radius:18px 18px 4px 18px}',
    '.noti{display:block;background:var(--pc);border:1px solid var(--pl);border-radius:16px;padding:14px;margin-bottom:10px;box-shadow:0 4px 12px rgba(194,65,12,.06)}.noti.new{border-left:5px solid #FFE3C2}',
    '.chatfab{background:linear-gradient(135deg,#FFF1E0,#FFE3C2 45%,#FF8A1F)!important;color:#C2410C!important;font-weight:800;box-shadow:0 10px 24px rgba(255,138,31,.45)!important}'
  ].join('\n');
  document.head.append(s);
})();
