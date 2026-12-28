/* ==========================================================================
   DONALD A KAYUM — QUANTITATIVE INFRASTRUCTURE & RESEARCH (INTERACTIVE JS)
   Zero external runtime dependencies · Works identically locally & on Pages
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // CONFIG: Live Web3Forms delivery to don@donkayum.com with automatic
  // graceful fallback (1-click copy brief + mailto + GitHub) if blocked
  // by a strict corporate firewall.
  // ------------------------------------------------------------------------
  var CONTACT_CONFIG = {
    formEndpoint: "https://api.web3forms.com/submit",
    web3formsAccessKey: "f9944b1b-9660-40ea-a099-9bb8de7c1cc6",
    contactEmail: "don@donkayum.com",
    linkedinUrl: "https://www.linkedin.com/in/donald-kayum-3bb85a83/",
    githubInquiryUrl: "https://github.com/dkayum62/agency-mbs/issues/new?template=02_prism_and_desk_licensing.yml",
    githubProfileUrl: "https://github.com/dkayum62",
    agencyMbsPortalUrl: "https://donaldkayum.com/agency-mbs/"
  };

  // ---------------- Mobile Navigation Toggle ----------------
  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---------------- Platform Deep-Dive Tabs (platforms.html) ----------------
  var suiteTabs = document.querySelectorAll(".suite-tab[data-platform]");
  var suitePanels = document.querySelectorAll(".platform-detail-panel[data-platform]");
  if (suiteTabs.length && suitePanels.length) {
    var activatePlatform = function (key, updateHash) {
      suiteTabs.forEach(function (btn) {
        var active = btn.getAttribute("data-platform") === key;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      suitePanels.forEach(function (panel) {
        var active = panel.getAttribute("data-platform") === key;
        if (active) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "hidden");
        }
      });
      if (updateHash && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "#" + key);
      }
    };

    suiteTabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activatePlatform(btn.getAttribute("data-platform"), true);
      });
    });

    var hashKey = (window.location.hash || "").replace("#", "").toLowerCase();
    if (["prism", "chord", "flux"].indexOf(hashKey) !== -1) {
      activatePlatform(hashKey, false);
    }
  }

  // ---------------- Helper: HTML Escape & Clipboard ----------------
  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function copyText(text, btn, defaultLabel) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = defaultLabel; }, 1800);
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); btn.textContent = "Copied!"; } catch (e) {}
      document.body.removeChild(ta);
      setTimeout(function () { btn.textContent = defaultLabel; }, 1800);
    }
  }

  // ---------------- Inline PDF Reader Modal ----------------
  var pdfModal = document.getElementById("pdf-modal");
  var pdfModalTitle = document.getElementById("pdf-modal-title");
  var pdfModalFrame = document.getElementById("pdf-modal-frame");
  var pdfModalDownload = document.getElementById("pdf-modal-download");
  var pdfModalClose = document.getElementById("pdf-modal-close");

  function openPdfModal(title, pdfUrl) {
    if (!pdfModal || !pdfModalFrame) {
      window.open(pdfUrl, "_blank", "noopener");
      return;
    }
    pdfModalTitle.textContent = title;
    pdfModalFrame.setAttribute("src", pdfUrl);
    if (pdfModalDownload) pdfModalDownload.setAttribute("href", pdfUrl);
    pdfModal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  }

  function closePdfModal() {
    if (!pdfModal) return;
    pdfModal.setAttribute("hidden", "hidden");
    if (pdfModalFrame) pdfModalFrame.setAttribute("src", "about:blank");
    document.body.style.overflow = "";
  }

  if (pdfModalClose) pdfModalClose.addEventListener("click", closePdfModal);
  if (pdfModal) {
    pdfModal.addEventListener("click", function (ev) {
      if (ev.target === pdfModal) closePdfModal();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !pdfModal.hasAttribute("hidden")) closePdfModal();
    });
  }

  // ---------------- Research Papers Renderer (index.html + research.html) ----------------
  var fullCatalogEl = document.getElementById("research-catalog");
  var featuredCatalogEl = document.getElementById("featured-research");

  function renderPaperCard(paper, compact) {
    var isPublished = paper.status === "published" && !!paper.pdf;
    var statusBadge = isPublished
      ? '<span class="tag live">Full PDF Available</span>'
      : '<span class="tag forthcoming">' + escHtml(paper.statusLabel || "Forthcoming Working Paper") + "</span>";

    var jelHtml = (paper.jel || []).length
      ? "<span>JEL: <code>" + escHtml(paper.jel.join(", ")) + "</code></span>"
      : "";

    var hlHtml = "";
    if ((paper.highlights || []).length) {
      hlHtml = '<div class="paper-highlights">' +
        paper.highlights.map(function (h) {
          return '<div class="paper-hl-item">' + escHtml(h) + "</div>";
        }).join("") +
        "</div>";
    }

    var figsHtml = "";
    if (!compact && (paper.figures || []).length) {
      figsHtml = '<div class="paper-figures-grid">' +
        paper.figures.map(function (f) {
          return '<figure><img src="' + escHtml(f.src) + '" alt="' + escHtml(f.caption) + '" loading="lazy" />' +
            "<figcaption>" + escHtml(f.caption) + "</figcaption></figure>";
        }).join("") +
        "</div>";
    }

    var actionButtons = "";
    if (isPublished) {
      actionButtons +=
        '<button type="button" class="btn btn-navy btn-sm js-open-pdf" data-title="' + escHtml(paper.title) + '" data-pdf="' + escHtml(paper.pdf) + '">Read PDF Inline</button>' +
        '<a class="btn btn-gold btn-sm" href="' + escHtml(paper.pdf) + '" download>Download PDF</a>';
      if (paper.pageUrl) {
        actionButtons += '<a class="btn btn-outline-dark btn-sm" href="' + escHtml(paper.pageUrl) + '">Permanent Page</a>';
      }
    } else {
      var reqUrl = "advisory.html?track=Research%20%2F%20Preprint%20Request&subject=" + encodeURIComponent("Preprint Request: " + paper.title) + "#contact";
      actionButtons += '<a class="btn btn-gold btn-sm" href="' + reqUrl + '">Request Preprint Notification</a>';
    }

    if (paper.ssrnUrl) {
      actionButtons += '<a class="btn btn-outline-dark btn-sm" href="' + escHtml(paper.ssrnUrl) + '" target="_blank" rel="noopener">View on SSRN</a>';
    }

    if (!compact) {
      actionButtons +=
        '<button type="button" class="btn btn-outline-dark btn-sm js-toggle-abstract" aria-expanded="false">Abstract &amp; Figures</button>' +
        '<button type="button" class="btn btn-outline-dark btn-sm js-toggle-cite" aria-expanded="false">Cite (BibTeX / APA)</button>';
    } else {
      actionButtons += '<a class="btn btn-outline-dark btn-sm" href="research.html#' + escHtml(paper.id) + '">Abstract &amp; Citation &rarr;</a>';
    }

    var detailsBlock = "";
    if (!compact) {
      detailsBlock =
        '<div class="paper-abstract-box js-abstract-panel" hidden>' +
          "<strong>Abstract</strong><p style='margin:0.45rem 0 0;'>" + escHtml(paper.abstract) + "</p>" +
          figsHtml +
        "</div>" +
        '<div class="js-cite-panel" hidden>' +
          '<div class="btn-row" style="margin-top:0.8rem;">' +
            '<button type="button" class="btn btn-navy btn-sm js-copy-bibtex">Copy BibTeX</button>' +
            '<button type="button" class="btn btn-outline-dark btn-sm js-copy-apa">Copy APA Citation</button>' +
          "</div>" +
          '<pre class="cite-box js-bibtex-text">' + escHtml(paper.bibtex || "") + "</pre>" +
          '<div class="paper-abstract-box js-apa-text" style="margin-top:0.55rem;font-size:0.85rem;"><strong>APA:</strong> ' + escHtml(paper.apa || "") + "</div>" +
        "</div>";
    } else {
      detailsBlock = '<p style="margin:0.55rem 0 0.9rem;color:#334155;font-size:0.95rem;">' + escHtml(paper.summary || paper.abstract) + "</p>";
    }

    return (
      '<article class="paper-card ' + (isPublished ? "published" : "forthcoming") + '" id="' + escHtml(paper.id) + '">' +
        '<div class="paper-meta">' +
          statusBadge +
          '<span class="tag">' + escHtml(paper.category) + "</span>" +
          "<span>" + escHtml(paper.date) + "</span>" +
          (paper.pages ? "<span>&middot; " + escHtml(paper.pages) + " pp.</span>" : "") +
          jelHtml +
        "</div>" +
        '<h3 class="paper-title">' + escHtml(paper.title) + "</h3>" +
        '<div class="paper-authors">' + escHtml(paper.authors) + (paper.venue ? " &middot; <em>" + escHtml(paper.venue) + "</em>" : "") + "</div>" +
        hlHtml +
        (compact ? detailsBlock : "") +
        '<div class="btn-row">' + actionButtons + "</div>" +
        (compact ? "" : detailsBlock) +
      "</article>"
    );
  }

  function wirePaperInteractions(container) {
    container.querySelectorAll(".js-open-pdf").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openPdfModal(btn.getAttribute("data-title"), btn.getAttribute("data-pdf"));
      });
    });
    container.querySelectorAll(".js-toggle-abstract").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".paper-card");
        var panel = card && card.querySelector(".js-abstract-panel");
        if (!panel) return;
        var willShow = panel.hasAttribute("hidden");
        if (willShow) panel.removeAttribute("hidden"); else panel.setAttribute("hidden", "hidden");
        btn.setAttribute("aria-expanded", willShow ? "true" : "false");
      });
    });
    container.querySelectorAll(".js-toggle-cite").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".paper-card");
        var panel = card && card.querySelector(".js-cite-panel");
        if (!panel) return;
        var willShow = panel.hasAttribute("hidden");
        if (willShow) panel.removeAttribute("hidden"); else panel.setAttribute("hidden", "hidden");
        btn.setAttribute("aria-expanded", willShow ? "true" : "false");
      });
    });
    container.querySelectorAll(".js-copy-bibtex").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".paper-card");
        var box = card && card.querySelector(".js-bibtex-text");
        if (box) copyText(box.textContent, btn, "Copy BibTeX");
      });
    });
    container.querySelectorAll(".js-copy-apa").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".paper-card");
        var box = card && card.querySelector(".js-apa-text");
        if (box) copyText(box.textContent.replace(/^APA:\s*/, ""), btn, "Copy APA Citation");
      });
    });
  }

  if (fullCatalogEl || featuredCatalogEl) {
    fetch("data/papers.json")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var papers = (data && data.papers) || [];

        if (featuredCatalogEl) {
          var top = papers.filter(function (p) { return p.status === "published"; }).slice(0, 3);
          if (!top.length) top = papers.slice(0, 3);
          featuredCatalogEl.innerHTML = top.map(function (p) { return renderPaperCard(p, true); }).join("");
          wirePaperInteractions(featuredCatalogEl);
        }

        if (fullCatalogEl) {
          var filterEl = document.getElementById("research-filters");
          var searchEl = document.getElementById("research-search");
          var countEl = document.getElementById("research-count");
          var activeCategory = "All";
          var categories = ["All"];
          papers.forEach(function (p) {
            if (categories.indexOf(p.category) === -1) categories.push(p.category);
          });

          if (filterEl) {
            filterEl.innerHTML = categories.map(function (cat) {
              return '<button type="button" class="filter-pill' + (cat === "All" ? " active" : "") + '" data-cat="' + escHtml(cat) + '">' + escHtml(cat) + "</button>";
            }).join("");
          }

          var drawCatalog = function () {
            var q = (searchEl && searchEl.value || "").trim().toLowerCase();
            var filtered = papers.filter(function (p) {
              var catOk = activeCategory === "All" || p.category === activeCategory;
              if (!catOk) return false;
              if (!q) return true;
              var hay = [p.title, p.abstract, p.category, p.venue, (p.tags || []).join(" "), (p.jel || []).join(" ")].join(" ").toLowerCase();
              return hay.indexOf(q) !== -1;
            });
            if (countEl) {
              countEl.textContent = "Showing " + filtered.length + " of " + papers.length + " papers";
            }
            if (!filtered.length) {
              fullCatalogEl.innerHTML = '<div class="card"><p>No matching papers found. Try clearing your filter or search query.</p></div>';
              return;
            }
            fullCatalogEl.innerHTML = filtered.map(function (p) { return renderPaperCard(p, false); }).join("");
            wirePaperInteractions(fullCatalogEl);
          };

          if (filterEl) {
            filterEl.addEventListener("click", function (ev) {
              var pill = ev.target.closest(".filter-pill");
              if (!pill) return;
              activeCategory = pill.getAttribute("data-cat");
              filterEl.querySelectorAll(".filter-pill").forEach(function (b) {
                b.classList.toggle("active", b === pill);
              });
              drawCatalog();
            });
          }
          if (searchEl) searchEl.addEventListener("input", drawCatalog);

          drawCatalog();

          // If deep-linked via hash (#paper-id), auto-expand its abstract cleanly
          var targetId = (window.location.hash || "").replace("#", "");
          if (targetId) {
            var targetCard = document.getElementById(targetId);
            if (targetCard) {
              var absPanel = targetCard.querySelector(".js-abstract-panel");
              var absBtn = targetCard.querySelector(".js-toggle-abstract");
              if (absPanel) absPanel.removeAttribute("hidden");
              if (absBtn) absBtn.setAttribute("aria-expanded", "true");
              setTimeout(function () { targetCard.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120);
            }
          }
        }
      })
      .catch(function () {
        var msg = '<div class="card"><p>Research catalog could not be loaded. Direct PDF access remains available under <code>papers/</code>.</p></div>';
        if (fullCatalogEl) fullCatalogEl.innerHTML = msg;
        if (featuredCatalogEl) featuredCatalogEl.innerHTML = msg;
      });
  }

  // ---------------- Institutional Inquiry Form (advisory.html & index.html) ----------------
  var contactForm = document.getElementById("institutional-contact-form");
  var contactStatus = document.getElementById("contact-form-status");

  if (contactForm) {
    // Support query-param prefill (e.g. from Research preprint requests)
    try {
      var params = new URLSearchParams(window.location.search);
      var qTrack = params.get("track");
      var qSubject = params.get("subject");
      if (qTrack && contactForm.elements.track) {
        var opts = Array.prototype.slice.call(contactForm.elements.track.options);
        opts.forEach(function (o) { if (o.value === qTrack) contactForm.elements.track.value = qTrack; });
      }
      if (qSubject && contactForm.elements.message && !contactForm.elements.message.value) {
        contactForm.elements.message.value = qSubject + "\n\nScope / Preferred follow-up details: ";
      }
    } catch (e) {}

    contactForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData(contactForm);
      var payload = {
        name: fd.get("name") || "",
        organization: fd.get("organization") || "",
        email: fd.get("email") || "",
        track: fd.get("track") || "",
        message: fd.get("message") || ""
      };
      var briefText =
        "Donald A Kayum — Institutional Inquiry\n" +
        "-------------------------------------------------\n" +
        "Name & Title: " + payload.name + "\n" +
        "Organization: " + payload.organization + "\n" +
        "Business Email: " + payload.email + "\n" +
        "Inquiry Track: " + payload.track + "\n\n" +
        "Scope & Notes:\n" + payload.message;

      if (CONTACT_CONFIG.formEndpoint) {
        var submitBtn = contactForm.querySelector('button[type="submit"]');
        var origLabel = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }
        var postBody = CONTACT_CONFIG.web3formsAccessKey
          ? {
              access_key: CONTACT_CONFIG.web3formsAccessKey,
              subject: "[donaldkayum.com] " + payload.track + " — " + payload.organization,
              from_name: "donaldkayum.com Institutional Inquiry",
              replyto: payload.email,
              name: payload.name,
              organization: payload.organization,
              email: payload.email,
              track: payload.track,
              message: payload.message,
              botcheck: !!fd.get("botcheck")
            }
          : payload;
        fetch(CONTACT_CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(postBody)
        })
          .then(function (resp) {
            return resp.json().catch(function () { return {}; }).then(function (data) {
              if (!resp.ok || (CONTACT_CONFIG.web3formsAccessKey && data.success === false)) {
                throw new Error(data.message || "Endpoint error");
              }
              return data;
            });
          })
          .then(function () {
            contactStatus.innerHTML =
              "<strong>Inquiry Sent Successfully.</strong> Thank you, " + escHtml(payload.name) +
              ". Your message has been delivered directly to <strong>" + escHtml(CONTACT_CONFIG.contactEmail) + "</strong> for private follow-up.";
            contactStatus.removeAttribute("hidden");
            contactForm.reset();
          })
          .catch(function () {
            renderFallbackStatus(briefText, payload);
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = origLabel;
            }
          });
      } else {
        renderFallbackStatus(briefText, payload);
      }
    });
  }

  function renderFallbackStatus(briefText, payload) {
    if (!contactStatus) return;
    var mailtoHref =
      "mailto:" + encodeURIComponent(CONTACT_CONFIG.contactEmail) +
      "?subject=" + encodeURIComponent("[Institutional Inquiry] " + payload.track + " — " + payload.organization) +
      "&body=" + encodeURIComponent(briefText);
    contactStatus.innerHTML =
      "<strong>Structured Inquiry Brief Ready</strong><br/>" +
      "Send directly to <strong>" + escHtml(CONTACT_CONFIG.contactEmail) + "</strong> or choose another private channel below (no GitHub account required):" +
      '<div class="btn-row" style="margin-top:0.75rem;">' +
        '<a class="btn btn-gold btn-sm" href="' + mailtoHref + '">Email ' + escHtml(CONTACT_CONFIG.contactEmail) + "</a>" +
        '<button type="button" class="btn btn-navy btn-sm" id="js-copy-brief">Copy Inquiry Brief</button>' +
        '<a class="btn btn-outline-dark btn-sm" href="' + CONTACT_CONFIG.githubInquiryUrl + '" target="_blank" rel="noopener">Submit via GitHub Intake</a>' +
        '<a class="btn btn-outline-dark btn-sm" href="' + CONTACT_CONFIG.linkedinUrl + '" target="_blank" rel="noopener">Message on LinkedIn</a>' +
      "</div>";
    contactStatus.removeAttribute("hidden");
    var copyBtn = document.getElementById("js-copy-brief");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(briefText, copyBtn, "Copy Inquiry Brief");
      });
    }
  }
})();
