/* Chart.js wrappers. */
(function () {
  'use strict';
  const BLUE = '#1565d8';
  const PURPLE = '#8b5cf6';
  let live = [];

  const valueLabels = {
    id: 'valueLabels',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillStyle = '#10265c';
      ctx.textAlign = 'center';
      chart.getDatasetMeta(0).data.forEach((point, i) => {
        ctx.fillText(chart.data.datasets[0].data[i] + '%', point.x, point.y - 9);
      });
      ctx.restore();
    }
  };

  function make(id, config) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    if (!window.Chart) {
      canvas.parentNode.textContent = 'Chart library could not be loaded.';
      return;
    }
    config.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: false }, config.options);
    live.push(new Chart(canvas, config));
  }

  const percentAxis = (min) => ({ min, max: 100, ticks: { callback: (v) => v + '%' } });

  window.Charts = {
    clear() { live.forEach((c) => c.destroy()); live = []; },
    line(id, labels, data, label) {
      const lowest = Math.min(...data);
      make(id, {
        type: 'line',
        data: { labels, datasets: [{ label, data, borderColor: BLUE, backgroundColor: 'rgba(21,101,216,.14)', fill: true, tension: 0.25, pointRadius: 4, pointBackgroundColor: BLUE }] },
        options: { layout: { padding: { top: 18, right: 14 } }, plugins: { legend: { display: false } }, scales: { y: percentAxis(Math.max(0, Math.floor((lowest - 10) / 10) * 10)) } },
        plugins: [valueLabels]
      });
    },
    bar(id, labels, data, label) {
      make(id, {
        type: 'bar',
        data: { labels, datasets: [{ label, data, backgroundColor: BLUE, borderRadius: 5, maxBarThickness: 34 }] },
        options: { plugins: { legend: { display: false } }, scales: { y: percentAxis(0) } }
      });
    },
    radar(id, labels, series) {
      const colours = [[BLUE, 'rgba(21,101,216,.22)'], [PURPLE, 'rgba(139,92,246,.22)']];
      make(id, {
        type: 'radar',
        data: { labels, datasets: series.map((s, i) => ({ label: s.label, data: s.data, borderColor: colours[i][0], backgroundColor: colours[i][1], pointBackgroundColor: colours[i][0] })) },
        options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } }, scales: { r: { min: 0, max: 100, ticks: { display: false, stepSize: 25 }, pointLabels: { font: { size: 11 } } } } }
      });
    }
  };
})();
