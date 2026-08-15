/* DIGISYSTEM — main.js */
(function () {
  "use strict";

  var header = document.getElementById("header");
  var hamburger = document.getElementById("hamburger");
  var navLinks = document.getElementById("navLinks");
  var navLinkItems = document.querySelectorAll(".nav-link");

  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 40);
    setActiveLink();
  }

  function setActiveLink() {
    var pos = window.scrollY + 120;
    navLinkItems.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) {
        var top = section.offsetTop;
        var bottom = top + section.offsetHeight;
        link.classList.toggle("active", pos >= top && pos < bottom);
      }
    });
  }

  function toggleMenu(force) {
    var open = typeof force === "boolean" ? force : !navLinks.classList.contains("open");
    navLinks.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (hamburger) hamburger.addEventListener("click", function () { toggleMenu(); });

  navLinkItems.forEach(function (link) {
    link.addEventListener("click", function () { toggleMenu(false); });
  });

  // Scroll reveal
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // Contact form (Supabase handoff)
  var SUPABASE_URL = "https://gvhrjcsfqhcvdksndqcx.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2aHJqY3NmcWhjdmRrc25kcWN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0MTQyNjgsImV4cCI6MjEwMTk5MDI2OH0.bc00jGTZB2V9AW6mK6CrZA99W9eRPS-0UWu8hGpmnAM";

  var form = document.getElementById("contactForm");
  var note = document.getElementById("formNote");
  if (form) {
    var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var name = document.getElementById("name").value.trim();
      var phone = document.getElementById("phone").value.trim();
      var req = document.getElementById("requirement").value.trim();
      var btn = form.querySelector("button[type='submit']");
      var originalText = btn.textContent;

      btn.disabled = true;
      btn.textContent = "Sending...";
      note.textContent = "";
      note.classList.remove("success", "error");

      var { error } = await supabase
        .from("orders")
        .insert([
          { customer_name: name, phone: phone, address: req }
        ]);

      if (error) {
        note.textContent = "Sorry, something went wrong. Please try again.";
        note.classList.add("error");
      } else {
        note.textContent = "Thanks, " + name + "! Your request has been received. We'll contact you shortly.";
        note.classList.add("success");
        form.reset();
      }

      btn.disabled = false;
      btn.textContent = originalText;
    });
  }

  // FAQ accordion
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    var ans = item.querySelector(".faq-a");
    if (!btn || !ans) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        var otherAns = other.querySelector(".faq-a");
        if (otherAns) otherAns.style.maxHeight = "";
      });
      if (!isOpen) {
        item.classList.add("open");
        ans.style.maxHeight = ans.scrollHeight + "px";
      }
    });
  });

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
