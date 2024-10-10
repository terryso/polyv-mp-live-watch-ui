export function isArray<T extends unknown[]>(target: unknown): target is T {
  return Array.isArray(target);
}

export function sortByNumber<T>(arr: T[], fn: (item: T) => number): T[] {
  const record: Record<number, T[]> = {};

  arr.forEach(item => {
    const num = fn(item);
    if (!record[num]) {
      record[num] = [];
    }
    record[num].push(item);
  });

  const newArr: T[] = [];
  Object.keys(record)
    .map(str => Number(str))
    .sort()
    .forEach(num => {
      newArr.push(...record[num]);
    });
  return newArr;
}
