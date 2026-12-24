// Keep all 200 epochs visible. The slider and the chart inspect the same point.
(() => {
  if (typeof trainingRuns === 'undefined') return;
  const get = id => document.getElementById(id);
  const model = get('model'), seed = get('seed'), metric = get('metric');
  const chart = get('curve'), epoch = get('epoch');
  const descriptions = {
    tears_base: 'TEARS Base ranks films from a written taste summary. This is the text model I used in the study.',
    gers_base: 'GERS Base turns the mix of genres in a viewer’s favorite films into a ranking.',
    recvae: 'RecVAE learns patterns across viewers’ ratings. I used it to see how well ratings alone could predict favorites.',
    tears_recvae: 'TEARS–RecVAE blends the written profile with rating history. Validation averages three different blends.',
    gers_recvae: 'GERS–RecVAE blends genre weights with rating history. Validation averages three blends. I used the equal blend in the study.'
  };
  const run = () => trainingRuns[model.value][seed.value];
  const format = value => value.toFixed(metric.value === 'score' ? 5 : 2);
  const left = 56, right = 12, top = 16, bottom = 212;
  let x, y;
  const point = () => {
    const i = Number(epoch.value) - 1;
    const value = run()[metric.value][i];
    get('readout').textContent = epoch.value + ' · ' + format(value);
    epoch.setAttribute('aria-valuetext', 'Epoch ' + epoch.value + ', ' + metric.selectedOptions[0].text + ' ' + format(value));
    const marker = get('marker');
    marker.setAttribute('cx', x(i));
    marker.setAttribute('cy', y(value));
  };

  function draw() {
    const width = chart.clientWidth;
    if (width <= left + right) return;
    const { best } = run();
    const values = run()[metric.value];
    const step = metric.value === 'score' ? 0.001 : 10;
    const min = Math.floor(Math.min(...values) / step) * step;
    const max = Math.ceil(Math.max(...values) / step) * step;
    x = i => left + (width - left - right) * i / (values.length - 1);
    y = v => bottom - (bottom - top) * (v - min) / (max - min);
    chart.replaceChildren();
    function add(tag, attrs, label) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (label !== undefined) node.textContent = label;
      chart.append(node);
    }
    for (let i = 0; i <= 4; i++) {
      const v = min + (max - min) * i / 4;
      add('line', { x1:left, x2:width-right, y1:y(v), y2:y(v), stroke:'#504857' });
      add('text', { x:left-9, y:y(v)+4, 'text-anchor':'end' }, v.toFixed(metric.value === 'score' ? 4 : 0));
    }
    for (const e of [1, 50, 100, 150, 200]) {
      add('text', { x:x(e-1), y:bottom+22, 'text-anchor':'middle' }, e);
    }
    add('polyline', {
      points:values.map((v,i) => x(i).toFixed(2) + ',' + y(v).toFixed(2)).join(' '),
      stroke:'#d4f53c', 'stroke-width':2, 'stroke-linejoin':'round', fill:'none'
    });
    add('line', { x1:x(best-1), x2:x(best-1), y1:top, y2:bottom, stroke:'#ff92c3', 'stroke-width':2, 'stroke-dasharray':'4 4' });
    add('circle', { id:'marker', r:5, fill:'#ff66aa', stroke:'#fff', 'stroke-width':2 });
    point();
  }

  function update(event) {
    const data = run();
    const score = metric.value === 'score';
    if (event?.target !== metric) epoch.value = data.best;
    get('model-note').textContent = descriptions[model.value];
    get('curve-caption').textContent = score ? 'Validation NDCG@50 by epoch · higher is better' : 'Training loss by epoch · lower is better';
    get('best').textContent = data.score[data.best-1].toFixed(5);
    get('last').textContent = data.score.at(-1).toFixed(5);
    get('hours').textContent = data.hours.toFixed(2) + ' h';
    get('memory').textContent = data.memory.toFixed(2) + ' GiB';
    get('curve-summary').textContent = 'The dashed line marks epoch ' + data.best +
      ', the highest validation score for this run. Training loss was ' + data.loss[data.best-1].toFixed(2) +
      ' at that point and ' + data.loss.at(-1).toFixed(2) + ' at epoch 200.';
    draw();
  }

  for (const control of [model, seed, metric]) control.addEventListener('change', update);
  epoch.addEventListener('input', point);
  get('peak').addEventListener('click', () => {
    epoch.value = run().best;
    point();
  });
  function inspect(event) {
    const rect = chart.getBoundingClientRect();
    const position = (event.clientX - rect.left - left) / (rect.width - left - right);
    epoch.value = 1 + Math.round(position * (epoch.max - 1));
    point();
  }
  chart.addEventListener('pointerdown', event => {
    chart.setPointerCapture(event.pointerId);
    inspect(event);
  });
  chart.addEventListener('pointermove', event => {
    if (chart.hasPointerCapture(event.pointerId)) inspect(event);
  });
  document.querySelector('.run-panel').hidden = false;
  update();
  new ResizeObserver(draw).observe(chart);
})();
