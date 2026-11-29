export const permutations = [[1, 2, 3], [2, 1, 3], [3, 2, 1], [1, 3, 2], [2, 3, 1], [3, 1, 2]];
export const cycles = ['e', '(12)', '(13)', '(23)', '(123)', '(132)'];

// 表中行元素在左，先作用列元素，再作用行元素。
export function compose(i, j) {
  const result = permutations[j].map(x => permutations[i][x - 1]);
  return permutations.findIndex(p => p.every((x, k) => x === result[k]));
}
