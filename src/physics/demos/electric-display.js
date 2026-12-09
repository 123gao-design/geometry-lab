export function electricPalette(pal) {
  const rgb = parseInt(pal.paper.slice(1), 16);
  const light = .213 * (rgb >> 16) + .715 * ((rgb >> 8) & 255) + .072 * (rgb & 255) > 145;
  return {
    gold: light ? '#976315' : '#f2ca77',
    violet: light ? '#60518f' : '#ada9ee',
    marker: light ? '#126568' : '#a8e1dd',
    grid: pal.graphite,
  };
}

// 电路和磁场图沿用仪器的纸色，区分场、活动测点与两组参与比较的量。
export function instrumentPalette(pal) {
  const {gold,violet,marker}=electricPalette(pal);
  return {...pal, orange:gold, sienna:gold, blue:violet, indigo:violet, purple:violet,
    green:marker, cyan:marker, pink:gold};
}

// 用同一纸面的墨色和底色画带符号的电荷。内部符号跟随电荷移动。
export function chargeGlyph(ctx, x, y, radius, charge, pal, colors) {
  const color = charge > 0 ? (colors?.gold || pal.orange) : charge < 0 ? (colors?.violet || pal.blue) : pal.graphite;
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, radius * .7, 0, 0, radius * 2.2);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'transparent');
  ctx.globalAlpha = .27;
  ctx.fillStyle = glow;
  ctx.fillRect(-2.2 * radius, -2.2 * radius, 4.4 * radius, 4.4 * radius);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2 * Math.PI);
  ctx.fillStyle = pal.paper;
  ctx.fill();
  ctx.globalAlpha = .17;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.lineWidth = Math.max(1.5, radius * .13);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (charge === 0) {
    ctx.ellipse(0, 0, radius * .23, radius * .34, 0, 0, 2 * Math.PI);
  } else {
    const arm = radius * .38;
    ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
    if (charge > 0) { ctx.moveTo(0, -arm); ctx.lineTo(0, arm); }
  }
  ctx.stroke();
  ctx.restore();
}

export function scientificTex(value) {
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(1).split('e');
  return mantissa + '\\times10^{' + Number(exponent) + '}';
}
