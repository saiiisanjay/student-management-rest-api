const express = require('express');
const controller = require('../controllers/studentController');
const validate = require('../middleware/validate');
const { studentSchema, updateStudentSchema } = require('../validators/studentSchemas');

const router = express.Router();

router.route('/')
  .post(validate(studentSchema), controller.createStudent)
  .get(controller.getStudents);

router.route('/:id')
  .get(controller.getStudentById)
  .put(validate(updateStudentSchema), controller.updateStudent)
  .delete(controller.deleteStudent);

module.exports = router;
