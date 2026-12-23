// Werringloer Komponentenmanagement – Partikel-Logo
// Zeichnet das Logo aus Punkten in jedes Element mit der Klasse "logo-slot".
//
// Die Zeichenfläche liegt im Platzhalter selbst und scrollt mit der Seite. Sie muss
// der Seite also nicht nachlaufen, deshalb zittert beim Scrollen nichts.
// Gezeichnet wird nur beim Aufbau (einmal, sobald das Logo sichtbar wird) und
// solange die Maus Punkte verschiebt. In Ruhe steht das Bild still.
// Ohne WebGL oder bei einem Fehler erscheint das normale Logo als Bild.

(function () {
  "use strict";

  var slots = Array.prototype.slice.call(document.querySelectorAll(".logo-slot"));
  if (!slots.length) {
    return;
  }
  var SRC = "assets/logo-mark-lg.webp";
  var COUNT = 5400;
  var PAD = 0.12; // Rand der Zeichenfläche für verschobene Punkte (Anteil je Seite)
  var BUILD = 1100; // Dauer des Aufbaus in ms
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  var VERT = [
    "attribute vec4 aPoint;", // x, y (−0.5…0.5 im Logo), Ton (1.x Silber, 2.x Grün), Zufall
    "uniform vec2 uHalf, uPx;", // halbe Logogröße in NDC, Größe eines CSS-Pixels in NDC
    "uniform vec3 uMouse;",
    "uniform float uBuild, uSize;",
    "varying float vTone, vShow;",
    "void main() {",
    "  float r = aPoint.w;",
    "  float m = clamp(uBuild * 1.8 - r * 0.8, 0.0, 1.0);",
    "  m = m * m * (3.0 - 2.0 * m);",
    "  float a = r * 251.0;",
    "  vec2 p = aPoint.xy * 2.0 * uHalf + vec2(cos(a), sin(a)) * (1.0 - m) * 70.0 * uPx;",
    "  vec2 d = (p - uMouse.xy) / uPx;",
    "  float l = length(d) + 0.001;",
    "  p += d / l * uPx * uMouse.z * 26.0 * exp(-l * l / 5200.0);",
    "  gl_Position = vec4(p, 0.0, 1.0);",
    "  gl_PointSize = uSize;",
    "  vTone = aPoint.z;",
    "  vShow = m;",
    "}"
  ].join("\n");
  var FRAG = [
    "precision mediump float;",
    "varying float vTone, vShow;",
    "void main() {",
    "  float a = smoothstep(0.5, 0.12, length(gl_PointCoord - 0.5)) * vShow;",
    "  float lum = fract(vTone);",
    "  vec3 c = vTone < 2.0 ? vec3(0.45, 0.52, 0.48) * (0.4 + 0.75 * lum) : vec3(0.55, 0.80, 0.63) * (0.75 + 1.1 * lum);",
    "  c = min(c, 1.0);",
    "  gl_FragColor = vec4(c * a, a);",
    "}"
  ].join("\n");

  // Bild abtasten: gefüllte Pixel als [x, y, Ton]
  function sample(img) {
    var w = 400;
    var h = Math.round((img.naturalHeight / img.naturalWidth) * w);
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    var g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data;
    var pts = [];
    for (var y = 0; y < h; y += 2) {
      for (var x = 0; x < w; x += 2) {
        var i = (y * w + x) * 4;
        var mx = Math.max(d[i], d[i + 1], d[i + 2]);
        if (d[i + 3] < 128 || mx < 22) {
          continue;
        }
        var green = d[i + 1] - Math.max(d[i], d[i + 2]) > 10;
        pts.push([x / w - 0.5, 0.5 - y / h, (green ? 2 : 1) + Math.min(0.99, mx / 255)]);
      }
    }
    for (var j = pts.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = pts[j];
      pts[j] = pts[k];
      pts[k] = t;
    }
    var out = new Float32Array(COUNT * 4);
    for (var n = 0; n < COUNT; n++) {
      var p = pts[n % pts.length];
      out[n * 4] = p[0] + ((Math.random() - 0.5) * 2.4) / w;
      out[n * 4 + 1] = p[1] + ((Math.random() - 0.5) * 2.4) / h;
      out[n * 4 + 2] = p[2];
      out[n * 4 + 3] = Math.random();
    }
    return { data: out, aspect: w / h };
  }

  function setup(slot, shape) {
    var canvas = document.createElement("canvas");
    var gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) {
      return false;
    }
    function shader(type, source) {
      var s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    }
    var program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return false;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, "aPoint");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var u = {};
    ["uHalf", "uPx", "uMouse", "uBuild", "uSize"].forEach(function (name) {
      u[name] = gl.getUniformLocation(program, name);
    });
    slot.appendChild(canvas);

    var build = reduceMotion ? 1 : 0;
    var started = reduceMotion;
    var mouse = { x: 0, y: 0, z: 0, tz: 0 };
    var frame = 0;
    var last = 0;

    function draw(now) {
      frame = 0;
      var dt = Math.min(50, last ? now - last : 16);
      last = now;
      if (started && build < 1) {
        build = Math.min(1, build + dt / BUILD);
      }
      mouse.z += (mouse.tz - mouse.z) * Math.min(1, dt / 140);
      if (Math.abs(mouse.tz - mouse.z) < 0.005) {
        mouse.z = mouse.tz;
      }
      gl.uniform3f(u.uMouse, mouse.x, mouse.y, mouse.z);
      gl.uniform1f(u.uBuild, build);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, COUNT);
      if ((started && build < 1) || mouse.z !== mouse.tz) {
        request();
      } else {
        last = 0;
      }
    }
    function request() {
      if (!frame) {
        frame = window.requestAnimationFrame(draw);
      }
    }
    function resize() {
      var w = slot.clientWidth;
      var h = slot.clientHeight;
      if (!w || !h) {
        return;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var full = 1 + PAD * 2;
      canvas.width = Math.round(w * full * dpr);
      canvas.height = Math.round(h * full * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      var lw = Math.min(w, h * shape.aspect);
      gl.uniform2f(u.uHalf, lw / w / full, lw / shape.aspect / h / full);
      gl.uniform2f(u.uPx, 2 / (w * full), 2 / (h * full));
      gl.uniform1f(u.uSize, 2.9 * dpr);
      request();
    }
    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(slot);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();

    if (!started) {
      if ("IntersectionObserver" in window) {
        var seen = new IntersectionObserver(function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) {
            started = true;
            seen.disconnect();
            request();
          }
        }, { threshold: 0.25 });
        seen.observe(slot);
      } else {
        started = true;
        request();
      }
    }
    if (finePointer && !reduceMotion) {
      slot.addEventListener("pointermove", function (event) {
        var r = canvas.getBoundingClientRect();
        mouse.x = ((event.clientX - r.left) / r.width) * 2 - 1;
        mouse.y = 1 - ((event.clientY - r.top) / r.height) * 2;
        mouse.tz = 1;
        request();
      });
      slot.addEventListener("pointerleave", function () {
        mouse.tz = 0;
        request();
      });
    }
    return true;
  }

  function fallback() {
    slots.forEach(function (slot) {
      slot.classList.add("logo-slot--bild");
    });
  }

  var img = new Image();
  img.onload = function () {
    var ok = false;
    try {
      var shape = sample(img);
      ok = slots.every(function (slot) {
        return setup(slot, shape);
      });
    } catch (error) {
      ok = false;
    }
    if (!ok) {
      fallback();
    }
  };
  img.src = SRC;
})();
