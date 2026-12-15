export function plural(count: number, noun: string): string {
  return `${count.toLocaleString('en-NG')} ${noun}${count === 1 ? '' : 's'}`;
}
