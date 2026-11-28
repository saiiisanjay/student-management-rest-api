const test = require('node:test');
const assert = require('node:assert/strict');
const { studentSchema } = require('../src/validators/studentSchemas');

const validStudent = {
  first_name: 'Asha',
  last_name: 'Kumar',
  email: 'ASHA@example.com',
  course: 'Computer Science',
  enrollment_date: '2026-01-15'
};

test('accepts valid student data and normalizes email', () => {
  const parsed = studentSchema.parse(validStudent);
  assert.equal(parsed.email, 'asha@example.com');
  assert.equal(parsed.status, 'active');
});

test('rejects an invalid email', () => {
  assert.equal(studentSchema.safeParse({ ...validStudent, email: 'not-an-email' }).success, false);
});

test('rejects an invalid date', () => {
  assert.equal(studentSchema.safeParse({ ...validStudent, enrollment_date: '2026-02-31' }).success, false);
});
