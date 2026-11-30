/* Favicon animado: marquee del logo ACC (derecha → izquierda).
   Se dibuja en un canvas y se reasigna al <link rel="icon"> en cada fotograma,
   porque Chrome/Safari no animan favicons SVG. */
(function () {
  var S = 64, LW = 114, LH = 38, GAP = 20;
  var k = S / LH, period = (LW + GAP / k);
  var path = new Path2D("M81.2002 19C81.2002 7.58944 88.3312 0 98.472 0C106.924 0 112.945 5.20178 114 12.9485H109.459C109.039 10.3479 107.693 7.98883 105.673 6.30999C103.652 4.63115 101.093 3.74672 98.472 3.82111C91.2916 3.82111 85.6891 9.65939 85.6891 19C85.6891 28.3406 91.2916 34.1789 98.472 34.1789C101.093 34.2532 103.652 33.3687 105.673 31.6896C107.694 30.0106 109.039 27.6513 109.459 25.0504H114C112.945 32.7982 106.924 38 98.472 38C88.3312 38 81.2002 30.4084 81.2002 19ZM41.0602 19C41.0602 7.58944 48.1913 0 58.3321 0C66.7837 0 72.8022 5.20178 73.8601 12.9485H69.3175C68.8993 10.3474 67.5545 7.98757 65.5336 6.30847C63.5127 4.62938 60.9533 3.7454 58.3321 3.82111C51.1485 3.82111 45.5492 9.65939 45.5492 19C45.5492 28.3406 51.1485 34.1789 58.3321 34.1789C60.9531 34.253 63.5117 33.3683 65.5323 31.6893C67.5529 30.0102 68.898 27.6511 69.3175 25.0504H73.8601C72.8022 32.7982 66.7837 38 58.3321 38C48.1913 38 41.0602 30.4084 41.0602 19ZM33.6172 37.4152L29.4024 26.8016H8.59549L4.38284 37.4152H0L14.8935 0.582667H18.9989L10.0915 23.0322H27.9075L18.9989 0.582667H23.1023L37.999 37.4152H33.6172Z");
  var c = document.createElement("canvas"); c.width = c.height = S;
  var ctx = c.getContext("2d");
  var link = document.querySelector('link[rel="icon"]');
  if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
  link.type = "image/png";
  var SPEED = 20, FPS = 30, t0 = performance.now(), timer = 0;
  var mq = matchMedia("(prefers-reduced-motion: reduce)");
  function frame() {
    var off = ((performance.now() - t0) / 1000 * SPEED / k) % period;
    ctx.fillStyle = "#ff5850"; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = "#1b1b1c";
    for (var i = 0; i < 3; i++) {
      ctx.save(); ctx.scale(k, k); ctx.translate(i * period - off, 0); ctx.fill(path); ctx.restore();
    }
    link.href = c.toDataURL("image/png");
  }
  function sync() {
    if (document.hidden || mq.matches) {
      if (timer) { clearInterval(timer); timer = 0; }
    } else if (!timer) {
      frame();
      timer = setInterval(frame, 1000 / FPS);
    }
  }
  frame();
  sync();
  document.addEventListener("visibilitychange", sync);
  if (mq.addEventListener) mq.addEventListener("change", sync);
})();
