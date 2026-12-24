// Werringloer Komponentenmanagement – UI-Helfer (kein Framework, kein Build-Schritt)
// Navigation (Dropdowns, mobil als Akkordeon) · Einblendungen · Prozessweg
// · Reiter · App-Showcase · Motivwechsel · Kennzahlen · Rechenbeispiel
// · Lesefortschritt · Kontaktformular

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var doc = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Barrierefreie Ansicht (Schalter im Header): kein Partikel-Logo, keine Animationen
  var a11yOn = function () {
    return doc.getAttribute("data-a11y") === "on";
  };
  var still = function () {
    return reduceMotion || a11yOn();
  };
  var each = function (selector, fn, root) {
    Array.prototype.forEach.call((root || document).querySelectorAll(selector), fn);
  };

  // --- Barrierefreie Ansicht -------------------------------------------------
  var a11yToggle = document.querySelector(".a11y-toggle");
  var applyA11y = function (on) {
    if (on) {
      doc.setAttribute("data-a11y", "on");
    } else {
      doc.removeAttribute("data-a11y");
    }
    if (a11yToggle) {
      a11yToggle.setAttribute("aria-pressed", on ? "true" : "false");
      a11yToggle.setAttribute("aria-label", on
        ? "Barrierefreie Ansicht ausschalten: Partikel-Logo und Animationen wieder anzeigen"
        : "Barrierefreie Ansicht einschalten: Partikel-Logo und Animationen ausblenden");
    }
    if (on) {
      each("[data-anim]", function (el) {
        el.classList.add("in");
      });
    }
  };
  applyA11y(a11yOn());
  if (a11yToggle) {
    a11yToggle.addEventListener("click", function () {
      var on = !a11yOn();
      try {
        window.localStorage.setItem("a11y", on ? "on" : "off");
      } catch (error) {
        // Ohne Speicher gilt die Wahl nur für diese Seite.
      }
      applyA11y(on);
    });
  }

  // --- Navigation ----------------------------------------------------------
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".has-panel"));
  var closePanels = function (except) {
    panels.forEach(function (li) {
      if (li !== except) {
        li.classList.remove("is-open");
        li.querySelector("button").setAttribute("aria-expanded", "false");
      }
    });
  };
  panels.forEach(function (li) {
    var button = li.querySelector("button");
    button.addEventListener("click", function () {
      var open = !li.classList.contains("is-open");
      closePanels(li);
      li.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".has-panel")) {
      closePanels(null);
    }
  });
  var setMenu = function (open) {
    if (!header || !navToggle) {
      return;
    }
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  };
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") {
      return;
    }
    var open = panels.filter(function (li) {
      return li.classList.contains("is-open");
    })[0];
    if (open) {
      closePanels(null);
      open.querySelector("button").focus();
    } else if (header && header.classList.contains("is-open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // Lesefortschritt unter der Kopfzeile
  if (header) {
    var progress = document.createElement("span");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    header.appendChild(progress);
    var queued = false;
    var setProgress = function () {
      queued = false;
      var max = doc.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    };
    window.addEventListener("scroll", function () {
      if (!queued) {
        queued = true;
        window.requestAnimationFrame(setProgress);
      }
    }, { passive: true });
    window.addEventListener("resize", setProgress);
    setProgress();
  }

  var year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // --- Einblendungen (dezent) ----------------------------------------------
  each("[data-stagger]", function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      if (!child.hasAttribute("data-anim")) {
        child.setAttribute("data-anim", "");
      }
      child.style.setProperty("--i", i);
    });
  });
  var revealTargets = document.querySelectorAll("[data-anim], .process, .showcase-app");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    each("[data-anim], .process, .showcase-app", function (el) {
      el.classList.add("in", "is-in");
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in", "is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    Array.prototype.forEach.call(revealTargets, function (el) {
      revealObserver.observe(el);
    });
  }

  // --- Handy: Zeilen und Zusatzlisten einklappen ----------------------------
  // Zeilen (.zeilen) zeigen am Handy nur die Überschrift, Listen mit
  // data-klapp="Beschriftung" stehen hinter einem Knopf. Ab 721 px ist alles offen.
  (function () {
    var klein = window.matchMedia("(max-width: 720px)");
    var nummer = 0;
    var knopf = function (klasse, ziel, inhalt) {
      var button = document.createElement("button");
      if (!inhalt.id) {
        nummer += 1;
        inhalt.id = "klapp-" + nummer;
      }
      button.type = "button";
      button.className = klasse;
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", inhalt.id);
      button.addEventListener("click", function () {
        var offen = ziel.classList.toggle("ist-offen");
        button.setAttribute("aria-expanded", offen ? "true" : "false");
      });
      return button;
    };
    var anpassen = function () {
      each(".zeilen > li", function (zeile) {
        var titel = zeile.querySelector("strong");
        var text = zeile.querySelector("span");
        var alt = titel && titel.querySelector(".klapp__zeile");
        if (!titel || !text) {
          return;
        }
        if (klein.matches && !alt) {
          var neu = knopf("klapp__zeile", zeile, text);
          while (titel.firstChild) {
            neu.appendChild(titel.firstChild);
          }
          titel.appendChild(neu);
        } else if (!klein.matches && alt) {
          while (alt.firstChild) {
            titel.insertBefore(alt.firstChild, alt);
          }
          titel.removeChild(alt);
          zeile.classList.remove("ist-offen");
        }
      });
      each("[data-klapp]", function (liste) {
        var davor = liste.previousElementSibling;
        var da = davor && davor.classList.contains("klapp__mehr");
        if (klein.matches && !da) {
          var mehr = knopf("klapp__mehr", liste, liste);
          mehr.textContent = liste.getAttribute("data-klapp");
          liste.parentNode.insertBefore(mehr, liste);
        } else if (!klein.matches && da) {
          davor.parentNode.removeChild(davor);
          liste.classList.remove("ist-offen");
        }
      });
    };
    anpassen();
    if (klein.addEventListener) {
      klein.addEventListener("change", anpassen);
    }
  })();

  // --- Reiter ([data-tabs]) ------------------------------------------------
  each("[data-tabs]", function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    if (!tabs.length) {
      return;
    }
    var motif = document.getElementById(group.getAttribute("data-shape-target") || "");
    var select = function (tab, focus) {
      tabs.forEach(function (other) {
        var active = other === tab;
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        other.setAttribute("aria-selected", active ? "true" : "false");
        other.setAttribute("tabindex", active ? "0" : "-1");
        if (panel) {
          panel.hidden = !active;
        }
      });
      if (focus) {
        tab.focus();
      }
      if (motif && tab.getAttribute("data-shape")) {
        motif.setAttribute("data-shape", tab.getAttribute("data-shape"));
      }
    };
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        var next = null;
        if (step) {
          next = tabs[(index + step + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          next = tabs[0];
        } else if (event.key === "End") {
          next = tabs[tabs.length - 1];
        }
        if (next) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
    select(tabs.filter(function (t) {
      return t.getAttribute("aria-selected") === "true";
    })[0] || tabs[0], false);
  });

  // --- App-Showcase ([data-showcase]) --------------------------------------
  // Geneigtes Produktfenster; Bildschirme wechseln, passende Detailkarten
  // (.callout[data-for="n"]) schweben heraus, die Maus neigt die Bühne leicht.
  each("[data-showcase]", function (box) {
    var screens = Array.prototype.slice.call(box.querySelectorAll(".showcase-app__screen img"));
    var callouts = Array.prototype.slice.call(box.querySelectorAll(".callout"));
    var stage = box.querySelector(".showcase-app__stage");
    var dotsBox = box.querySelector(".showcase-app__dots");
    var current = 0;
    var timer = null;
    var dots = [];
    var show = function (n) {
      current = (n + screens.length) % screens.length;
      screens.forEach(function (img, i) {
        img.classList.toggle("is-active", i === current);
      });
      callouts.forEach(function (c) {
        c.classList.toggle("is-shown", Number(c.getAttribute("data-for") || 0) === current);
      });
      dots.forEach(function (d, i) {
        d.setAttribute("aria-pressed", i === current ? "true" : "false");
      });
    };
    if (dotsBox && screens.length > 1) {
      screens.forEach(function (img, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ansicht " + (i + 1) + ": " + (img.getAttribute("alt") || ""));
        b.addEventListener("click", function () {
          stop();
          show(i);
        });
        dotsBox.appendChild(b);
        dots.push(b);
      });
    }
    var stop = function () {
      window.clearInterval(timer);
      timer = null;
    };
    var start = function () {
      if (!timer && !still() && screens.length > 1) {
        timer = window.setInterval(function () {
          show(current + 1);
        }, 5200);
      }
    };
    show(0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          start();
        } else {
          stop();
        }
      }, { threshold: 0.3 }).observe(box);
    }
    var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (stage && fine && !reduceMotion) {
      box.addEventListener("pointermove", function (event) {
        var r = box.getBoundingClientRect();
        var x = (event.clientX - r.left) / r.width - 0.5;
        var y = (event.clientY - r.top) / r.height - 0.5;
        stage.style.transform = "rotateY(" + (-9 + x * 8).toFixed(2) + "deg) rotateX(" + (4 - y * 6).toFixed(2) + "deg)";
      });
      box.addEventListener("pointerleave", function () {
        stage.style.transform = "";
      });
    }
  });

  // --- Motivwechsel im Takt einer Schrittliste ([data-shape-cycle]) ---------
  each("[data-shape-cycle]", function (slot) {
    var shapes = slot.getAttribute("data-shape-cycle").split(/\s+/);
    var list = document.getElementById(slot.getAttribute("data-cycle-steps") || "");
    var steps = list ? Array.prototype.slice.call(list.children) : [];
    var index = 0;
    var timer = null;
    var inView = false;
    var setStep = function (i) {
      index = (i + shapes.length) % shapes.length;
      slot.setAttribute("data-shape", shapes[index]);
      steps.forEach(function (step, n) {
        step.classList.toggle("is-active", n === index);
      });
    };
    var stop = function () {
      window.clearInterval(timer);
      timer = null;
    };
    var start = function () {
      if (!timer && !still() && inView) {
        timer = window.setInterval(function () {
          setStep(index + 1);
        }, 4200);
      }
    };
    setStep(0);
    steps.forEach(function (step, n) {
      if (n >= shapes.length) {
        return;
      }
      step.addEventListener("mouseenter", function () {
        stop();
        setStep(n);
      });
      step.addEventListener("mouseleave", start);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) {
          start();
        } else {
          stop();
        }
      }, { threshold: 0.3 }).observe(list || slot);
    }
  });

  // --- Kennzahlen zählen hoch ([data-count]) -------------------------------
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var render = function (el, value) {
      var decimals = Number(el.getAttribute("data-decimals") || 0);
      el.textContent = (el.getAttribute("data-prefix") || "") +
        value.toLocaleString("de-DE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
        (el.getAttribute("data-suffix") || "");
    };
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        countObserver.unobserve(entry.target);
        var el = entry.target;
        var end = parseFloat(el.getAttribute("data-count")) || 0;
        var t0 = null;
        var step = function (now) {
          t0 = t0 === null ? now : t0;
          var t = Math.min(1, (now - t0) / 1600);
          render(el, t >= 1 ? end : end * (1 - Math.pow(2, -10 * t)));
          if (t < 1) {
            window.requestAnimationFrame(step);
          }
        };
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counters, function (el) {
      el.style.minWidth = el.offsetWidth + "px";
      render(el, 0);
      countObserver.observe(el);
    });
  }

  // --- Tabellen mit Kopfzeile: Spaltennamen für die gestapelte Handy-Ansicht ---
  each(".table", function (table) {
    var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) {
      return th.textContent.trim();
    });
    if (!heads.length) {
      return;
    }
    table.classList.add("table--stack");
    each("tbody tr", function (tr) {
      Array.prototype.forEach.call(tr.children, function (td, i) {
        if (heads[i]) {
          td.setAttribute("data-label", heads[i]);
        }
      });
    }, table);
  });

  // --- App-Clips: spielen nur sichtbar, mit Pause-Knopf; still bei a11y/reduced motion
  var clips = Array.prototype.slice.call(document.querySelectorAll("[data-clip]"));
  if (clips.length) {
    var setClip = function (video, play) {
      var box = video.closest(".clip");
      if (play && !still() && !video.hasAttribute("data-paused")) {
        var p = video.play();
        if (p && p.catch) {
          p.catch(function () {});
        }
      } else {
        video.pause();
      }
      if (box) {
        box.classList.toggle("is-paused", video.paused);
      }
    };
    var clipIo = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.__visible = entry.isIntersecting;
        setClip(entry.target, entry.isIntersecting);
      });
    }, { threshold: 0.4 }) : null;
    clips.forEach(function (video) {
      if (clipIo) {
        clipIo.observe(video);
      }
      video.addEventListener("pause", function () {
        video.closest(".clip").classList.add("is-paused");
      });
      video.addEventListener("play", function () {
        video.closest(".clip").classList.remove("is-paused");
      });
    });
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-clip-toggle]");
      if (btn) {
        var video = btn.closest(".clip").querySelector("video");
        if (video.paused) {
          video.removeAttribute("data-paused");
          setClip(video, true);
          btn.setAttribute("aria-label", "Rundgang anhalten");
        } else {
          video.setAttribute("data-paused", "");
          setClip(video, false);
          btn.setAttribute("aria-label", "Rundgang abspielen");
        }
      } else if (event.target.closest(".a11y-toggle")) {
        clips.forEach(function (video) {
          setClip(video, !!video.__visible);
        });
      }
    });
  }

  // --- Kleine Rechner (data-calc): Skonto (Handwerk), Stillstand (Industrie) --
  // Annahmen bewusst einfach: Skonto 2 % auf rund die Hälfte des Einkaufs;
  // Stillstand: ein Viertel weniger ungeplanter Stunden.
  var fmtEuro = function (v) {
    return Math.round(v).toLocaleString("de-DE") + " €";
  };
  var rangeValue = function (input) {
    var min = input.getAttribute("data-log-min");
    if (!min) {
      return parseFloat(input.value);
    }
    var max = parseFloat(input.getAttribute("data-log-max"));
    var raw = parseFloat(min) * Math.pow(max / parseFloat(min), input.value / 100);
    var unit = raw >= 100000 ? 10000 : raw >= 10000 ? 1000 : raw >= 1000 ? 100 : 10;
    return Math.round(raw / unit) * unit;
  };
  var CALC = {
    skonto: function (v) {
      var lost = v.volumen * 0.5 * 0.02 * (1 - v.genutzt / 100);
      return { out: { volumen: fmtEuro(v.volumen), genutzt: v.genutzt + " %" }, res: { verloren: fmtEuro(lost), fuenf: fmtEuro(lost * 5) } };
    },
    stillstand: function (v) {
      var year = v.kosten * v.stunden;
      return { out: { kosten: fmtEuro(v.kosten), stunden: v.stunden + " h" }, res: { jahr: fmtEuro(year), viertel: fmtEuro(year * 0.25) } };
    },
  };
  each("[data-calc]", function (form) {
    var fn = CALC[form.getAttribute("data-calc")];
    var box = form.closest(".calc-body") || form;
    if (!fn) {
      return;
    }
    var run = function () {
      var v = {};
      each("input[type=range]", function (input) {
        v[input.name] = rangeValue(input);
      }, form);
      var r = fn(v);
      Object.keys(r.out).forEach(function (k) {
        var el = form.querySelector('[data-out="' + k + '"]');
        var input = form.querySelector('[name="' + k + '"]');
        if (el) {
          el.textContent = r.out[k];
        }
        if (input) {
          input.setAttribute("aria-valuetext", r.out[k]);
        }
      });
      Object.keys(r.res).forEach(function (k) {
        var el = box.querySelector('[data-res="' + k + '"]');
        if (el) {
          el.textContent = r.res[k];
        }
      });
    };
    form.addEventListener("input", run);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    run();
  });

  // --- Klick-Demo (Industrie): Störung melden in drei Schritten -------------
  each("[data-clickdemo]", function (demo) {
    var screens = demo.querySelectorAll("[data-step]");
    var dots = demo.querySelectorAll(".clickdemo__steps i");
    var show = function (n) {
      Array.prototype.forEach.call(screens, function (sc) {
        var on = sc.getAttribute("data-step") === String(n);
        sc.hidden = !on;
        sc.classList.toggle("is-on", on);
      });
      Array.prototype.forEach.call(dots, function (dot, i) {
        dot.classList.toggle("on", i < n);
      });
    };
    var step = 1;
    demo.addEventListener("click", function (event) {
      var next = event.target.closest("[data-next]");
      if (next) {
        if (step === 2) {
          each("[data-choice]", function (el) {
            el.textContent = next.textContent.trim();
          }, demo);
        }
        step = Math.min(4, step + 1);
        show(step);
      } else if (event.target.closest("[data-reset]")) {
        step = 1;
        show(step);
      }
    });
    show(step);
  });

  // --- Selbsttest (Handwerk): Ergebnis und passende Hilfe je Auswahl --------
  var selftest = document.querySelector(".selftest");
  if (selftest) {
    var HELP = {
      finance: ["WK Finance", "wk-finance.html", "finance"],
      material: ["WK Material", "wk-material.html", "material"],
      ki: ["KI-Werkstatt", "ki-werkstatt.html", "ki-werkstatt"],
      tools: ["Kleine Tools", "digitalisierung-software.html", ""],
      software: ["Alte Software erneuern", "digitalisierung-software.html", ""],
    };
    var countEl = selftest.querySelector("[data-selftest-count]");
    var textEl = selftest.querySelector("[data-selftest-text]");
    var helpEl = selftest.querySelector("[data-selftest-help]");
    var updateSelftest = function () {
      var checked = Array.prototype.filter.call(selftest.querySelectorAll("input[type=checkbox]"), function (box) {
        return box.checked;
      });
      countEl.textContent = checked.length;
      textEl.textContent = checked.length === 0
        ? "Kreuzen Sie an, was zutrifft – wir zeigen, was helfen kann."
        : checked.length <= 2
          ? "Hier lohnt ein gezielter Blick:"
          : checked.length <= 4
            ? "Mehrere Stellen kosten Zeit. Sinnvoll in dieser Reihenfolge:"
            : "Hier steckt viel Potenzial – am besten Schritt für Schritt:";
      var seen = {};
      helpEl.innerHTML = "";
      checked.forEach(function (box) {
        var key = box.getAttribute("data-help");
        var h = HELP[key];
        if (!h || seen[key]) {
          return;
        }
        seen[key] = true;
        var li = document.createElement("li");
        li.innerHTML = '<a href="' + h[1] + '">' + (h[2] ? '<img src="assets/apps/icons/wk-' + h[2] + '.webp" alt="" width="320" height="183" />' : "") + h[0] + "</a>";
        helpEl.appendChild(li);
      });
    };
    selftest.addEventListener("change", updateSelftest);
    updateSelftest();
  }

  // --- Rechenbeispiel: freiwerdendes Kapital (#kapitalrechner) --------------
  var calc = document.getElementById("kapitalrechner");
  if (calc) {
    var euro = function (value) {
      return Math.round(value).toLocaleString("de-DE") + " €";
    };
    var $ = function (id) {
      return document.getElementById(id);
    };
    var lager = $("calc-lager");
    var lagerValue = function () {
      var min = parseFloat(lager.getAttribute("data-log-min"));
      var max = parseFloat(lager.getAttribute("data-log-max"));
      var raw = min * Math.pow(max / min, lager.value / 100);
      var unit = raw >= 1000000 ? 100000 : raw >= 100000 ? 10000 : 1000;
      return Math.round(raw / unit) * unit;
    };
    var update = function () {
      var value = lagerValue();
      var ruhend = $("calc-ruhend").value / 100;
      var abbau = $("calc-abbau").value / 100;
      var kosten = $("calc-kosten").value / 100;
      var frei = value * ruhend * abbau;
      $("calc-lager-out").textContent = euro(value);
      lager.setAttribute("aria-valuetext", euro(value));
      // Feste Annahmen liegen in versteckten Feldern; sichtbare Regler bekommen Anzeige und Vorlesetext
      [["calc-ruhend", ruhend], ["calc-abbau", abbau], ["calc-kosten", kosten]].forEach(function (pair) {
        var out = $(pair[0] + "-out");
        if (out) {
          var text = Math.round(pair[1] * 100) + " %";
          out.textContent = text;
          $(pair[0]).setAttribute("aria-valuetext", text);
        }
      });
      $("calc-frei").textContent = euro(frei);
      $("calc-jahr").textContent = euro(frei * kosten);
      $("calc-bar-after").style.setProperty("--w", (1 - ruhend * abbau).toFixed(3));
    };
    calc.addEventListener("input", update);
    calc.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    update();
  }

  // --- Kontaktformular (#contact-form) --------------------------------------
  // Sendet an den Formulardienst und leitet auf danke.html weiter. Der Dienst
  // liefert keine CORS-Antwort ("no-cors"): nur Netzwerkfehler sind erkennbar.
  // Ohne JavaScript greift das normale POST des Formulars.
  var form = document.getElementById("contact-form");
  // Thema aus dem Link vorbelegen, z. B. kontakt.html?thema=quick-check
  var themaKey = /[?&]thema=([a-z0-9-]+)/.exec(location.search);
  var themaOpt = themaKey && document.querySelector('#thema option[data-key="' + themaKey[1] + '"]');
  if (themaOpt) {
    themaOpt.selected = true;
  }
  if (form && window.fetch) {
    var status = document.getElementById("form-status");
    var button = form.querySelector('button[type="submit"]');
    var say = function (text, kind) {
      status.textContent = text;
      status.className = "form-status is-visible " + kind;
    };
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var missing = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (field) {
        return !field.value.trim() || !field.checkValidity();
      });
      if (missing.length) {
        say("Bitte füllen Sie die markierten Pflichtfelder aus (" + missing.map(function (f) {
          if (f.getAttribute("data-label")) {
            return f.getAttribute("data-label");
          }
          var label = form.querySelector('label[for="' + f.id + '"]');
          return label ? label.textContent.replace("*", "").trim() : f.name;
        }).join(", ") + ").", "error");
        missing[0].focus();
        return;
      }
      button.disabled = true;
      say("Ihre Anfrage wird gesendet …", "pending");
      fetch(form.action, { method: "POST", body: new FormData(form), mode: "no-cors" })
        .then(function () {
          window.location.href = "danke.html";
        })
        .catch(function () {
          button.disabled = false;
          say("Die Anfrage konnte gerade nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie an service@werringloer.de (+49 160 277 65 12).", "error");
        });
    });
  }
});
