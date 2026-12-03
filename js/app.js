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
    var both = state.watched[0] && state.watched[1];
    [0, 1].forEach(function (i) { $("s" + (i + 1)).hidden = !state.watched[i]; });
    votebtn.disabled = !both;
    status.textContent = both ? "" : "Mira los dos videos para habilitar la votación.";
  }

  function openDialog(title, url, vertical) {
    dt.textContent = title;
    dframe.src = url;
    dlg.classList.toggle("vert", vertical);
    if (!dlg.open) dlg.showModal();
  }
  function closeDialog() { if (dlg.open) dlg.close(); dframe.src = "about:blank"; }

  [0, 1].forEach(function (i) {
    var v = VIDEOS[i];
    var box = $("b" + (i + 1));
    $("t" + (i + 1)).textContent = v.titulo;

    var t = thumbUrl(v);
    if (t) {
      var img = new Image();
      img.className = "thumb";
      img.alt = "";
      img.onload = function () { box.classList.add("has-thumb"); };
      img.onerror = function () { if (img.parentNode) img.parentNode.removeChild(img); };
      img.src = t;
      box.insertBefore(img, box.firstChild);
    }

    box.onclick = function () {
      state.watched[i] = true; save(); refresh();

      var url = embedUrl(v.link);
      var esRed = /instagram\.com|tiktok\.com/.test(v.link);
      var esMovil = window.matchMedia("(max-width:700px)").matches;

      // Instagram y TikTok suelen no cargar dentro de la ventana en celular
      if (url && !(esMovil && esRed)) {
        openDialog("Video " + (i + 1) + (v.titulo ? " · " + v.titulo : ""), url, !!v.vertical);
      } else {
        window.open(v.link, "_blank", "noopener");
      }
    };
  });

  votebtn.onclick = function () {
    // El límite de 1 voto lo pone el formulario de Google (cuenta de Google + 1 respuesta).
    // Si el enlace es un formulario incrustable (embedded=true) se abre en la ventana; si es forms.gle, en pestaña nueva.
    if (FORM_URL.indexOf("embedded=true") > -1) openDialog("Votación · " + (typeof TEMA_TITULO !== "undefined" ? TEMA_TITULO : ""), FORM_URL, true);
    else window.open(FORM_URL, "_blank", "noopener");
  };

  $("dclose").onclick = closeDialog;
  dlg.addEventListener("cancel", function () { dframe.src = "about:blank"; });

  refresh();
})();
