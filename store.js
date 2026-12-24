const form = document.querySelector('#sizes');
const hint = document.querySelector('#size-hint');
const bag = document.querySelector('#bag');
const count = document.querySelector('#count');
const confirmation = document.querySelector('#confirmation');
const submit = form.querySelector('.add');

form.addEventListener('change', () => {
  hint.textContent = '';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const size = form.elements.size.value;
  if (!size) {
    hint.textContent = 'Choose a size before adding the sneakers.';
    form.elements.size[0].focus();
    return;
  }
  count.textContent = '1';
  confirmation.textContent = 'In your bag · 1 pair · EU ' + size;
  form.hidden = true;
  bag.hidden = false;
  confirmation.focus();
});

function showSizes() {
  bag.hidden = true;
  form.hidden = false;
  (form.querySelector(':checked') || form.elements.size[0]).focus();
}

document.querySelector('#edit').addEventListener('click', () => {
  submit.textContent = 'Update size';
  showSizes();
});

document.querySelector('#remove').addEventListener('click', () => {
  count.textContent = '0';
  submit.textContent = 'Add to bag';
  form.reset();
  showSizes();
});
