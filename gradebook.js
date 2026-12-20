(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StudyMateGradebook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function courseAverage(grades, courseId) {
    const valid = grades.filter(g =>
      g.courseId === courseId &&
      Number.isFinite(Number(g.mark)) &&
      Number(g.mark) >= 0 &&
      Number(g.mark) <= 20 &&
      Number.isFinite(Number(g.weight)) &&
      Number(g.weight) > 0
    );
    const totalWeight = valid.reduce((sum, g) => sum + Number(g.weight), 0);
    if (!totalWeight) return null;
    return valid.reduce((sum, g) => sum + Number(g.mark) * Number(g.weight), 0) / totalWeight;
  }

  function overallAverage(courses, grades) {
    const weightedCourses = courses
      .map(course => ({
        average: courseAverage(grades, course.id),
        coefficient: course.coef == null ? 1 : Number(course.coef)
      }))
      .filter(item => item.average !== null &&
        Number.isFinite(item.coefficient) && item.coefficient > 0);
    const totalCoefficient = weightedCourses.reduce((sum, item) => sum + item.coefficient, 0);
    if (!totalCoefficient) return null;
    return weightedCourses.reduce(
      (sum, item) => sum + item.average * item.coefficient, 0
    ) / totalCoefficient;
  }

  return { courseAverage, overallAverage };
});
