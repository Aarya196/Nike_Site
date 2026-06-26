export const initNavbar = () => {
  const navbar = document.querySelector("[data-navbar]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");

  const sync = () => {
    navbar?.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  toggle?.addEventListener("click", () => {
    const isOpen = menu?.classList.toggle("is-open");
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("is-open");
      toggle?.setAttribute("aria-label", "Open menu");
    });
  });

  window.addEventListener("scroll", sync, { passive: true });
  sync();
};
