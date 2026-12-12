/* FIT AI - Exercise Library Compatibility Fix
   Load this file AFTER gif-library.js and AFTER the main inline application script,
   but BEFORE </body>. It corrects old GIF paths and makes the import re-run safely.
*/
(function () {
  'use strict';

  const G = window.FITAI_GIFS;
  if (!G || !Array.isArray(G.exercises)) {
    console.error('[FIT AI] gif-library.js did not load or FITAI_GIFS.exercises is missing.');
    return;
  }

  // The actual repository layout is assets/exercises/<Category>/<filename>.gif
  // Older manifest entries incorrectly include the extra "gifs/" directory.
  const fixPath = (value) => {
    if (!value || typeof value !== 'string') return value;
    return value
      .replace(/^\.?\//, '')
      .replace(/^assets\/exercises\/gifs\//i, 'assets/exercises/')
      .replace(/^\/?assets\/exercises\/gifs\//i, 'assets/exercises/');
  };

  G.exercises.forEach((exercise) => {
    exercise.gif = fixPath(exercise.gif);
    exercise.poster = fixPath(exercise.poster);
  });

  // Keep all source categories valid. Existing standard categories remain unchanged;
  // additional categories found in the GIF manifest are added instead of being rejected.
  const standard = [
    ['chest', 'الصدر', 'Chest'],
    ['back', 'الظهر', 'Back'],
    ['shoulders', 'الكتف', 'Shoulders'],
    ['biceps', 'البايسبس', 'Biceps'],
    ['triceps', 'الترايسبس', 'Triceps'],
    ['legs', 'الرجل والمؤخرة', 'Legs'],
    ['abs', 'البطن', 'Abs'],
    ['forearms_calves', 'الساعد والسمانة', 'Forearms & Calves'],
    ['cardio', 'الكارديو', 'Cardio'],
    ['stretching', 'الإطالات والحركة', 'Stretching']
  ];

  const store = window.ExStore;
  // ExStore is a top-level const in the main app, so it is not a window property.
  // Use the global lexical binding when available.
  let categories;
  try { categories = ExStore.categories; } catch (_) { categories = null; }

  if (Array.isArray(categories)) {
    standard.forEach(([id, labelAr, labelEn]) => {
      if (!categories.some((c) => c.id === id)) categories.push({ id, labelAr, labelEn });
    });

    const aliases = {
      'upper-legs': 'legs',
      'lower-legs': 'legs',
      'upper_legs': 'legs',
      'lower_legs': 'legs',
      'forearms': 'forearms_calves',
      'calves': 'forearms_calves'
    };

    G.exercises.forEach((exercise) => {
      const raw = String(exercise.cat || '').trim().toLowerCase();
      if (aliases[raw]) {
        exercise.cat = aliases[raw];
      } else if (raw && !categories.some((c) => c.id === raw)) {
        categories.push({
          id: raw,
          labelAr: raw,
          labelEn: raw.replace(/[-_]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
        });
      }
    });
  }

  // Increment the manifest version and clear only import markers.
  // The exercise records are not deleted; ExStore keeps its own backup before replacing.
  G.version = Math.max(Number(G.version) || 0, 2);
  try {
    localStorage.removeItem('fitai_ex_lib_replaced');
    localStorage.removeItem('fitai_ex_gif_meta');
  } catch (_) {}

  console.info('[FIT AI] Exercise manifest ready:', G.exercises.length, 'exercises');
})();
