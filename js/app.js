(function () {
  var KEY = "votacion_upsin_tema" + (typeof TEMA_ID !== "undefined" ? TEMA_ID : "1");
  var state = { watched: [false, false] };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && s.watched) state = { watched: s.watched };   // se ignora cualquier "voted" guardado antes
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  var dlg = $("dlg"), dframe = $("dframe"), dt = $("dt"), status = $("status");
  var votebtn = $("votebtn");
  if (typeof TEMA_TITULO !== "undefined") $("tema").textContent = TEMA_TITULO;

  function driveId(link) {
    var m = link.match(/\/d\/([\w-]+)/) || link.match(/[?&]id=([\w-]+)/);
    return (link.indexOf("drive.google.com") > -1 && m) ? m[1] : null;
  }
  function youtubeId(link) {
    var y = link.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    return (link.indexOf("youtu") > -1 && y) ? y[1] : null;
  }

  // Convierte el enlace (Drive, YouTube/Shorts, Instagram, TikTok) en una URL que se pueda incrustar.
  // Devuelve null si el enlace no se puede incrustar (ej. enlaces cortos vt.tiktok.com).
  function embedUrl(link) {
    var d = driveId(link);
    if (d) return "https://drive.google.com/file/d/" + d + "/preview";
    var y = youtubeId(link);
    if (y) return "https://www.youtube.com/embed/" + y + "?autoplay=1";
    var ig = link.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p)\/([\w-]+)/);
    if (ig) return "https://www.instagram.com/reel/" + ig[1] + "/embed";
    var tt = link.match(/tiktok\.com\/.*\/video\/(\d+)/);
    if (tt) return "https://www.tiktok.com/embed/v2/" + tt[1];
    return null;
  }

  // Miniatura: usa "miniatura" del config si existe; si no, la saca de Drive o YouTube.
  function thumbUrl(v) {
    if (v.miniatura) return v.miniatura;
    var d = driveId(v.link);
    if (d) return "https://drive.google.com/thumbnail?id=" + d + "&sz=w800";
    var y = youtubeId(v.link);
    if (y) return "https://img.youtube.com/vi/" + y + "/hqdefault.jpg";
    return null;
  }

  function refresh() {
    var both = state.watched[0]
