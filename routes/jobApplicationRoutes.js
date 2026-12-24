const express = require("express");
const router = express.Router();
const upload = require("../config/resumeStorage");

const {
  submitApplication,
  getAllApplications,
} = require("../controllers/jobApplicationController");

// Turn upload errors (wrong file type, too large) into a 400 instead of a 500.
const uploadResume = (req, res, next) => {
  upload.single("resume")(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Resume must be 10MB or smaller"
        : err.message || "Resume upload failed";
    return res.status(err.status || (err.code ? 400 : 500)).json({ message });
  });
};

router.post("/submit-job", uploadResume, submitApplication);
router.get("/all", getAllApplications);

module.exports = router;
