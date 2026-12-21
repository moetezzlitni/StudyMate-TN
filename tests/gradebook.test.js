"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { courseAverage, overallAverage } = require("../gradebook.js");

test("course average uses assessment weights", () => {
  assert.equal(courseAverage([
    { courseId: "math", mark: 10, weight: 1 },
    { courseId: "math", mark: 16, weight: 3 }
  ], "math"), 14.5);
});

test("overall average applies course coefficients after course averages", () => {
  const courses = [{ id: "math", coef: 3 }, { id: "history", coef: 1 }];
  const grades = [
    { courseId: "math", mark: 16, weight: 1 },
    { courseId: "history", mark: 8, weight: 1 }
  ];
  assert.equal(overallAverage(courses, grades), 14);
});

test("courses without assessments do not dilute the overall average", () => {
  assert.equal(overallAverage(
    [{ id: "math", coef: 2 }, { id: "empty", coef: 8 }],
    [{ courseId: "math", mark: 12, weight: 1 }]
  ), 12);
});

test("empty gradebook returns null", () => {
  assert.equal(courseAverage([], "math"), null);
  assert.equal(overallAverage([{ id: "math", coef: 1 }], []), null);
});

test("invalid marks and non-positive assessment weights are ignored", () => {
  const grades = [
    { courseId: "math", mark: 12, weight: 1 },
    { courseId: "math", mark: 25, weight: 1 },
    { courseId: "math", mark: 18, weight: 0 },
    { courseId: "math", mark: 8, weight: -2 }
  ];
  assert.equal(courseAverage(grades, "math"), 12);
});

test("invalid course coefficients are excluded from overall average", () => {
  assert.equal(overallAverage(
    [{ id: "math", coef: 2 }, { id: "bad", coef: 0 }],
    [
      { courseId: "math", mark: 15, weight: 1 },
      { courseId: "bad", mark: 5, weight: 1 }
    ]
  ), 15);
});

test("blank, null, and boolean marks or weights are not treated as zero", () => {
  const grades = [
    { courseId: "math", mark: 10, weight: 1 },
    { courseId: "math", mark: "", weight: 1 },
    { courseId: "math", mark: null, weight: 1 },
    { courseId: "math", mark: false, weight: 1 },
    { courseId: "math", mark: 20, weight: "" },
    { courseId: "math", mark: 20, weight: null },
    { courseId: "math", mark: 20, weight: false }
  ];
  assert.equal(courseAverage(grades, "math"), 10);
});

test("numeric strings from imported data remain supported", () => {
  assert.equal(courseAverage([
    { courseId: "math", mark: "12.5", weight: "2" },
    { courseId: "math", mark: "15", weight: "2" }
  ], "math"), 13.75);
});
