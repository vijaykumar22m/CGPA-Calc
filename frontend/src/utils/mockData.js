// Mock grading schemes for different point scales
export const mockGradingSchemes = {
  '10': {
    name: '10 Point Scale',
    grades: [
      { grade: 'O', points: 10, minMarks: 90, maxMarks: 100 },
      { grade: 'A+', points: 9, minMarks: 80, maxMarks: 89 },
      { grade: 'A', points: 8, minMarks: 70, maxMarks: 79 },
      { grade: 'B+', points: 7, minMarks: 60, maxMarks: 69 },
      { grade: 'B', points: 6, minMarks: 55, maxMarks: 59 },
      { grade: 'C', points: 5, minMarks: 50, maxMarks: 54 },
      { grade: 'P', points: 4, minMarks: 40, maxMarks: 49 },
      { grade: 'F', points: 0, minMarks: 0, maxMarks: 39 }
    ],
    toPercentage: (cgpa) => (cgpa * 9.5)
  },
  '7': {
    name: '7 Point Scale',
    grades: [
      { grade: 'A', points: 7, minMarks: 80, maxMarks: 100 },
      { grade: 'B', points: 6, minMarks: 70, maxMarks: 79 },
      { grade: 'C', points: 5, minMarks: 60, maxMarks: 69 },
      { grade: 'D', points: 4, minMarks: 50, maxMarks: 59 },
      { grade: 'E', points: 3, minMarks: 40, maxMarks: 49 },
      { grade: 'F', points: 0, minMarks: 0, maxMarks: 39 }
    ],
    toPercentage: (cgpa) => (cgpa * 14.3)
  },
  '5': {
    name: '5 Point Scale',
    grades: [
      { grade: 'A', points: 5, minMarks: 80, maxMarks: 100 },
      { grade: 'B', points: 4, minMarks: 70, maxMarks: 79 },
      { grade: 'C', points: 3, minMarks: 60, maxMarks: 69 },
      { grade: 'D', points: 2, minMarks: 50, maxMarks: 59 },
      { grade: 'F', points: 0, minMarks: 0, maxMarks: 49 }
    ],
    toPercentage: (cgpa) => (cgpa * 20)
  },
  '4': {
    name: '4 Point Scale (GPA)',
    grades: [
      { grade: 'A', points: 4.0, minMarks: 90, maxMarks: 100 },
      { grade: 'A-', points: 3.7, minMarks: 87, maxMarks: 89 },
      { grade: 'B+', points: 3.3, minMarks: 83, maxMarks: 86 },
      { grade: 'B', points: 3.0, minMarks: 80, maxMarks: 82 },
      { grade: 'B-', points: 2.7, minMarks: 77, maxMarks: 79 },
      { grade: 'C+', points: 2.3, minMarks: 73, maxMarks: 76 },
      { grade: 'C', points: 2.0, minMarks: 70, maxMarks: 72 },
      { grade: 'C-', points: 1.7, minMarks: 67, maxMarks: 69 },
      { grade: 'D+', points: 1.3, minMarks: 63, maxMarks: 66 },
      { grade: 'D', points: 1.0, minMarks: 60, maxMarks: 62 },
      { grade: 'F', points: 0.0, minMarks: 0, maxMarks: 59 }
    ],
    toPercentage: (cgpa) => (cgpa * 25)
  }
};

// Mock calculation utilities
export const calculateSemesterGPA = (subjects, gradingScheme) => {
  let totalCredits = 0;
  let totalPoints = 0;
  
  subjects.forEach(subject => {
    if (subject.credits && subject.gradePoints) {
      const credits = parseFloat(subject.credits);
      const points = parseFloat(subject.gradePoints);
      totalCredits += credits;
      totalPoints += credits * points;
    }
  });
  
  return totalCredits > 0 ? totalPoints / totalCredits : 0;
};

export const calculateCGPA = (semesters, gradingScheme) => {
  let totalCredits = 0;
  let totalPoints = 0;
  
  semesters.forEach(semester => {
    semester.subjects.forEach(subject => {
      if (subject.credits && subject.gradePoints) {
        const credits = parseFloat(subject.credits);
        const points = parseFloat(subject.gradePoints);
        totalCredits += credits;
        totalPoints += credits * points;
      }
    });
  });
  
  return totalCredits > 0 ? totalPoints / totalCredits : 0;
};