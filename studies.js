// The image links also work without the full-size preview dialog.
if (typeof HTMLDialogElement !== 'undefined') {
  const viewer = document.createElement('dialog');
  viewer.className = 'study-zoom';
  viewer.setAttribute('aria-labelledby', 'preview-title');
  viewer.innerHTML = '<form method="dialog"><strong id="preview-title"></strong><button autofocus>Close</button></form>';
  document.body.append(viewer);
  const preview = new Image();
  for (const link of document.querySelectorAll('.screens .expand')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.src = link.href;
      preview.alt = link.querySelector('img').alt;
      viewer.append(preview);
      viewer.querySelector('strong').textContent = link.nextElementSibling.textContent;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
