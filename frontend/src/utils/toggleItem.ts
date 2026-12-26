/** Adiciona o item à lista, ou o remove se já estiver nela. */
export function toggleItem<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}
