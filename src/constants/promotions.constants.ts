export const PROMOTION_PAGE = {
  title: 'Promote Students',
  subtitle: 'Move students into their class for the new academic year',
  from: 'Promote from',
  to: 'Promote to',
  fields: { year: 'Academic Year', class: 'Class', section: 'Section' },
  placeholders: { year: 'Select year', class: 'Select class', section: 'Select section', allSections: 'All sections' },
  selectClassPrompt: 'Choose a class to see its students',
  empty: 'No students left to promote in this class',
  noTargetYear: 'Add the next academic year first, then run the year rollover to copy your classes into it.',
  noTargetClasses: 'This academic year has no classes yet. Run the year rollover to copy them from the previous year.',
  repeatHint: 'For a student who is repeating the year, leave them unticked and promote them separately into the same class.',
} as const;

/** The most students the server moves in one request. */
export const PROMOTION_BATCH_SIZE = 500;
