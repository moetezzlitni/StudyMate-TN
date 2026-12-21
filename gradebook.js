(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StudyMateGradebook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function numericValue(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    if (typeof value !== "string" || value.trim() === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function courseAverage(grades, courseId) {
    const valid = grades
      .filter(g => g.courseId === courseId)
      .map(g => ({ mark: numericValue(g.mark), weight: numericValue(g.weight) }))
      .filter(g => g.mark !== null && g.mark >= 0 && g.mark <= 20 &&
        g.weight !== null && g.weight > 0);
    const totalWeight = valid.reduce((sum, g) => sum + g.weight, 0);
    if (!totalWeight) return null;
    return valid.reduce((sum, g) => sum + g.mark * g.weight, 0) / totalWeight;
  }

  function overallAverage(courses, grades) {
    const weightedCourses = courses
      .map(course => ({
        average: courseAverage(grades, course.id),
        coefficient: course.coef == null ? 1 : numericValue(course.coef)
      }))
      .filter(item => item.average !== null &&
        item.coefficient !== null && item.coefficient > 0);
    const totalCoefficient = weightedCourses.reduce((sum, item) => sum + item.coefficient, 0);
    if (!totalCoefficient) return null;
    return weightedCourses.reduce(
      (sum, item) => sum + item.average * item.coefficient, 0
    ) / totalCoefficient;
  }

  return { courseAverage, overallAverage };
});
