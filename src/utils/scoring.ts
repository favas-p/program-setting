export function calculateScore(
  section: 'single' | 'group' | 'general',
  category: 'A' | 'B' | 'C' | '',
  position: 1 | 2 | 3,
  grade: 'A Grade' | 'B Grade' | 'C Grade' | 'No Grade' = 'No Grade'
): number {
  let gradeScore = 0;
  let categoryScore = 0;
  let sectionScore = 0;

  // Grade Score (Single only)
  if (section === 'single') {
    switch (grade) {
      case 'A Grade':
        gradeScore = 5;
        break;
      case 'B Grade':
        gradeScore = 3;
        break;
      case 'C Grade':
        gradeScore = 1;
        break;
      default:
        gradeScore = 0;
    }

    // Category Score (Single only)
    if (category === 'A') {
      switch (position) {
        case 1:
          categoryScore = 10;
          break;
        case 2:
          categoryScore = 7;
          break;
        case 3:
          categoryScore = 5;
          break;
      }
    } else if (category === 'B') {
      switch (position) {
        case 1:
          categoryScore = 7;
          break;
        case 2:
          categoryScore = 5;
          break;
        case 3:
          categoryScore = 3;
          break;
      }
    } else if (category === 'C') {
      switch (position) {
        case 1:
          categoryScore = 5;
          break;
        case 2:
          categoryScore = 3;
          break;
        case 3:
          categoryScore = 1;
          break;
      }
    }
  }

  // Section Score
  if (section === 'group') {
    switch (position) {
      case 1:
        sectionScore = 20;
        break;
      case 2:
        sectionScore = 15;
        break;
      case 3:
        sectionScore = 10;
        break;
    }
  } else if (section === 'general') {
    switch (position) {
      case 1:
        sectionScore = 25;
        break;
      case 2:
        sectionScore = 20;
        break;
      case 3:
        sectionScore = 15;
        break;
    }
  } else if (section === 'single') {
    // Single section doesn't have separate section score
    sectionScore = 0;
  }

  return gradeScore + categoryScore + sectionScore;
}

