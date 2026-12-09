// Clean responsive SVG charts and progress visualizations
import { escapeHtml } from './utils.js';

export function renderProgressRing(percent, { size = 110, stroke = 10, label = '', sublabel = '', color = 'var(--color-accent)' } = {}) {
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return `
    <div style="position:relative;width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--border-color)" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" style="transition:stroke-dashoffset 450ms ease" />
      </svg>
      <div style="position:absolute;text-align:center;line-height:1.15">
        <div style="font-weight:800;font-size:${Math.round(size * 0.21)}px">${escapeHtml(label || `${Math.round(pct)}%`)}</div>
        ${sublabel ? `<div class="text-xs text-muted">${escapeHtml(sublabel)}</div>` : ''}
      </div>
    </div>
  `;
}

export function renderWeeklyActivityChart(days) {
  // days: [{ label: 'Mon', minutes: 35, goal: 45 }]
  const maxVal = Math.max(30, ...days.map((d) => Math.max(d.minutes, d.goal || 0)));
  const width = 420;
  const height = 160;
  const padX = 24;
  const barWidth = 30;
  const gap = (width - padX * 2 - barWidth * days.length) / Math.max(1, days.length - 1);

  const bars = days
    .map((d, idx) => {
      const x = padX + idx * (barWidth + gap);
      const barH = Math.max(4, Math.round((d.minutes / maxVal) * 105));
      const y = 125 - barH;
      const fill = d.minutes >= (d.goal || 30) ? 'var(--color-accent)' : 'var(--color-secondary)';
      return `
        <g>
          <rect x="${x}" y="20" width="${barWidth}" height="105" rx="7" fill="var(--bg-surface-muted)" />
          <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="7" fill="${fill}">
            <title>${escapeHtml(d.label)}: ${d.minutes} mins</title>
          </rect>
          <text x="${x + barWidth / 2}" y="145" text-anchor="middle" font-size="11" fill="var(--text-muted)">${escapeHtml(d.label)}</text>
          <text x="${x + barWidth / 2}" y="${Math.max(14, y - 5)}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-secondary)">${d.minutes > 0 ? `${d.minutes}m` : ''}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block" role="img" aria-label="Weekly study minutes bar chart">
      ${bars}
    </svg>
  `;
}

export function renderSkillBreakdownBars(skills) {
  // skills: [{ name, scoreLabel, percent, color }]
  return `
    <div style="display:flex;flex-direction:column;gap:14px">
      ${skills
        .map(
          (s) => `
        <div>
          <div class="flex justify-between items-center mb-1" style="margin-bottom:6px">
            <span class="text-sm font-semibold">${escapeHtml(s.name)}</span>
            <span class="text-sm font-bold">${escapeHtml(s.scoreLabel)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.max(0, Math.min(100, s.percent))}%;background:${s.color || 'var(--color-secondary)'}"></div>
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}
