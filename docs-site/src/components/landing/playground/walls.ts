// iOS wallpapers for the playground and the Home Screen showcase. The files
// in public/walls are 720 px copies of Apple's wallpapers; the full-size
// originals stay out of git (see ios-walls/ in .gitignore).

export type Wall = {
  id: string;
  name: string;
  from: string;
  // Each set has a Home Screen and a Lock Screen picture, in light and dark.
  // Sets without one of those reuse what they have.
  home: { light: string; dark: string };
  lock: { light: string; dark: string };
};

const file = (name: string) => `/walls/${name}.webp`;

function fourWay(id: string, name: string, from: string): Wall {
  return {
    id,
    name,
    from,
    home: { light: file(`${id}-home-light`), dark: file(`${id}-home-dark`) },
    lock: { light: file(`${id}-lock-light`), dark: file(`${id}-lock-dark`) },
  };
}

function homeAndLock(id: string, name: string, from: string): Wall {
  const home = file(`${id}-home`);
  const lock = file(`${id}-lock`);
  return { id, name, from, home: { light: home, dark: home }, lock: { light: lock, dark: lock } };
}

function lightAndDark(id: string, name: string, from: string): Wall {
  const light = file(`${id}-light`);
  const dark = file(`${id}-dark`);
  return { id, name, from, home: { light, dark }, lock: { light, dark } };
}

export const WALLS: Wall[] = [
  fourWay('dusk', 'Dusk', 'iOS 26'),
  fourWay('sky', 'Sky', 'iOS 26'),
  fourWay('shadow', 'Shadow', 'iOS 26'),
  fourWay('halo', 'Halo', 'iOS 26'),
  fourWay('celosia', 'Celosia', 'iOS 27'),
  lightAndDark('azure', 'Azure', 'iOS 18'),
  homeAndLock('mist-blue', 'Mist Blue', 'iPhone 17'),
  homeAndLock('sage', 'Sage', 'iPhone 17'),
  homeAndLock('cosmic-orange', 'Cosmic Orange', 'iPhone 17 Pro'),
  homeAndLock('space-black', 'Space Black', 'iPhone Air'),
];

export const DEFAULT_WALL = WALLS[0];

/** The wallpaper each widget opens on, chosen to suit its accent. A pick
 *  from the wallpaper buttons replaces it for that widget. */
export const WIDGET_WALL: Record<string, string> = {
  gita: 'sage',
  'verse-of-the-day': 'halo',
  weather: 'sky',
  aqi: 'azure',
  'time-progress': 'dusk',
  birthday: 'celosia',
  'color-wear': 'cosmic-orange',
  car: 'space-black',
  schedule: 'mist-blue',
  github: 'shadow',
  quotes: 'halo',
  'notion-quotes': 'shadow',
  'quote-light': 'mist-blue',
  'notion-countdowns': 'dusk',
  countdowns: 'celosia',
  'countdowns-v2': 'azure',
};

export const wallThumb = (wall: Wall) => file(`${wall.id}-thumb`);

export function wallById(id: string): Wall {
  return WALLS.find((w) => w.id === id) ?? DEFAULT_WALL;
}
