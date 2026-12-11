const Student = require("../models/Student");


// VIEW ALL STUDENTS

async function getAllStudents(req, res, next) {

    try {

        const students = await Student.find().select("-__v");

        res.status(200).json({

            count: students.length,

            students: students.map((student) => ({

                id: student._id,

                name: student.name,

                email: student.email,

                course: student.course,

                profileImage: student.profileImage,

                role: student.role,

                createdAt: student.createdAt
            }))
        });

    } catch (error) {

        next(error);
    }
}


// DELETE STUDENT

async function deleteStudent(req, res, next) {

    try {

        const student = await Student.findById(
            req.params.id
        );

        if (!student) {

            return res.status(404).json({

                message: "Student not found."
            });
        }

        await Student.findByIdAndDelete(req.params.id);

        res.status(200).json({

            message: "Student deleted successfully."
        });

    } catch (error) {

        if (error.name === "CastError") {

            return res.status(400).json({

                message: "Invalid student ID."
            });
        }

        next(error);
    }
}

module.exports = {
    getAllStudents,
    deleteStudent
};