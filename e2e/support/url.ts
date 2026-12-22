export function pageParam(value: number): RegExp {
  return new RegExp(`[?&]page=${value}(&|$)`, 'u');
}
