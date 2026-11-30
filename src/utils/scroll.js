/** Smoothly scrolls to a homepage section by id ('top' scrolls to the very top). */
export const scrollToSection = (id) => {
  if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
  else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
