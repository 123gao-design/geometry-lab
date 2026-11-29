// 固定的教学模拟记录，同时用于平面图、空间图和数据表。
export const studyRecords = Array.from({ length: 72 }, (_, index) => {
  const hourStep = Math.floor(index / 6);
  const student = index % 6;
  const hours = (hourStep + 1) / 2;
  const sleep = 5.5 + ((student + 2 * hourStep) % 6) * 0.5;
  const variation = [-8, -4, -1, 2, 5, 8][student];
  return {
    编号: index + 1, 小时: hours, 睡眠时长: sleep,
    分数: Math.round(48 + 5.8 * hours + 1.6 * (sleep - 5.5) + variation),
  };
});

export const sleepGroup = row => row.睡眠时长 < 7 ? '睡眠不足 7 小时' : '睡眠至少 7 小时';
export const groupedStudy = studyRecords.map(row => ({ ...row, 分组: sleepGroup(row) }));
export const hourBins = Array.from({length: 6}, (_, i) => `(${i}, ${i+1}]`);
export const scoreBins = Array.from({length: 6}, (_, i) => `${40+10*i}–${49+10*i}`);
export const frequencyGrid = hourBins.flatMap((练习区间, x) => scoreBins.map((分数段, y) => ({
  练习区间, 分数段, 人数: studyRecords.filter(row => Math.ceil(row.小时)-1 === x && Math.floor((row.分数-40)/10) === y).length,
})));

export const week = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
export const slots = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
const visits = [
  [8, 16, 23, 19, 28, 31, 20, 7],
  [9, 18, 26, 22, 31, 34, 22, 8],
  [11, 20, 25, 24, 32, 38, 25, 9],
  [10, 22, 28, 26, 35, 42, 27, 10],
  [12, 24, 30, 28, 36, 39, 23, 8],
  [18, 32, 41, 48, 44, 34, 18, 6],
  [15, 28, 36, 40, 38, 29, 16, 5],
];
export const heat = week.flatMap((日期, day) =>
  slots.map((时段, slot) => ({ 日期, 时段, 人数: visits[day][slot] })));
export const heatMax = Math.max(...heat.map(d => d.人数));
export function heatFill(value, max = heatMax) {
  const strength = Math.round(8 + 85 * value / max);
  return `color-mix(in srgb, var(--blue) ${strength}%, var(--bg2))`;
}

const width = 11, height = 9;
export const temperature = Array.from({ length: width * height }, (_, index) => {
  const x = index % width, y = Math.floor(index / width);
  const peak = Math.exp(-((x - 6) ** 2 / 10 + (y - 5) ** 2 / 5));
  return { '横向（cm）': x, '纵向（cm）': y, '温度（℃）': Math.round((20 + 18 * peak) * 10) / 10 };
});

export const spatialTypes = {
  Scatter3D: {
    data: studyRecords, fields: ['小时', '睡眠时长', '分数'],
    axes: ['练习（小时）', '睡眠（小时）', '测验（分）'],
    limits: [[0, 6], [5, 8], [40, 100]], ticks: [[0, 2, 4, 6], [5, 6, 7, 8], [40, 60, 80, 100]],
    initial: 22,
  },
  Column3D: {
    data: heat, fields: ['日期', '时段', '人数'], axes: ['日期', '时刻', '到访（人）'],
    limits: [[-0.5, 6.5], [-0.5, 7.5], [0, 50]], ticks: [[0, 2, 4, 6], [0, 2, 4, 7], [0, 25, 50]],
    initial: heat.findIndex(d => d.人数 === heatMax),
  },
  Surface3D: {
    data: temperature, fields: ['横向（cm）', '纵向（cm）', '温度（℃）'],
    axes: ['横向（cm）', '纵向（cm）', '温度（℃）'],
    limits: [[0, 10], [0, 8], [20, 40]], ticks: [[0, 5, 10], [0, 4, 8], [20, 30, 40]],
    columns: width, initial: 5 * width + 6,
  },
};
