// Static sample forecast (labelled "Sample forecast" on screen). Ported from the prototype.
export type City = [name: string, temp: number, cond: string, hi: number, lo: number];
export const CITIES: Record<string, City> = {
  'addis ababa': ['Addis Ababa', 19, 'Partly cloudy', 23, 11],
  hawassa: ['Hawassa', 24, 'Sunny', 28, 14],
  adama: ['Adama', 26, 'Sunny', 30, 15],
  'bahir dar': ['Bahir Dar', 23, 'Light rain', 27, 13],
  'dire dawa': ['Dire Dawa', 29, 'Sunny', 33, 19],
  jimma: ['Jimma', 21, 'Cloudy', 25, 12],
};
export type Sky = 'sun' | 'cloud' | 'rain';
export function hours(c: City) {
  const icons: Sky[] = ['sun', 'cloud', 'cloud', 'rain', 'sun'];
  return ['Now', '13:00', '16:00', '19:00', '22:00'].map((t, i) => ({ t, d: c[1] + [0, 2, 1, -3, -6][i], sky: icons[i] }));
}
export function days(c: City) {
  const names = ['Today', 'Tomorrow'];
  const now = new Date();
  for (let i = 2; i < 5; i++) names.push(new Date(now.getTime() + i * 864e5).toLocaleDateString('en', { weekday: 'short' }));
  return names.map((n, i) => ({ n, c: ['Partly cloudy', 'Sunny', 'Light rain', 'Cloudy', 'Sunny'][i], hi: c[3] + [0, 1, -2, -1, 2][i], lo: c[4] + [0, 0, 1, -1, 0][i] }));
}
/** Sample current conditions for the details row: [feels like °, humidity %, wind km/h]. */
const DETAILS: Record<string, [number, number, number]> = {
  'Addis Ababa': [20, 64, 15], Hawassa: [25, 58, 12], Adama: [27, 41, 18],
  'Bahir Dar': [23, 72, 10], 'Dire Dawa': [31, 35, 14], Jimma: [21, 69, 9],
};
export function details(c: City) {
  const [feels, humidity, wind] = DETAILS[c[0]] ?? [c[1], 60, 12];
  return { feels, humidity, wind };
}
