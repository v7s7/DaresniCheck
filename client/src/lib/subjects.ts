export const SUBJECTS = [
  { code: 'math.algebra', name: 'Algebra' },
  { code: 'math.calculus', name: 'Calculus' },
  { code: 'math.statistics', name: 'Statistics' },
  { code: 'math.geometry', name: 'Geometry' },
  { code: 'math.trigonometry', name: 'Trigonometry' },
  { code: 'eng.grammar', name: 'English Grammar' },
  { code: 'eng.writing', name: 'Essay Writing' },
  { code: 'eng.literature', name: 'Literature' },
  { code: 'eng.composition', name: 'Composition' },
  { code: 'science.physics', name: 'Physics' },
  { code: 'science.chemistry', name: 'Chemistry' },
  { code: 'science.biology', name: 'Biology' },
  { code: 'science.earth', name: 'Earth Science' },
  { code: 'history.world', name: 'World History' },
  { code: 'history.us', name: 'US History' },
  { code: 'history.european', name: 'European History' },
  { code: 'languages.spanish', name: 'Spanish' },
  { code: 'languages.french', name: 'French' },
  { code: 'languages.german', name: 'German' },
  { code: 'languages.mandarin', name: 'Mandarin' },
] as const;

export type SubjectCode = typeof SUBJECTS[number]['code'];

export function getSubjectByCode(code: string) {
  return SUBJECTS.find(subject => subject.code === code);
}

export function getSubjectsByCategory(category: string) {
  return SUBJECTS.filter(subject => subject.code.startsWith(category));
}
