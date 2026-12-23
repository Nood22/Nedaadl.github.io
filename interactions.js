// Keep the sample preferences in the browser. No ratings are sent or saved.
for (const slider of document.querySelectorAll('.demo input')) {
  const update = () => {
    const percent = slider.value + '%';
    slider.style.setProperty('--fill', percent);
    slider.nextElementSibling.textContent = percent;
    slider.setAttribute('aria-valuetext', percent);
  };
  slider.addEventListener('input', update);
  update();
}
