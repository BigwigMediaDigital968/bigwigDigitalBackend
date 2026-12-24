const sendEmail = require("../utils/sendEmail");
const Application = require("../modals/application.model");

const HR_EMAIL = process.env.HR_EMAIL || "hr@bigwigmediadigital.com";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

exports.submitApplication = async (req, res) => {
  try {
    const {
      fullName,
      email,
      mobileNumber,
      experience,
      cctc,
      ectc,
      noticePeriod,
      coverLetter,
    } = req.body;

    const resume = req.file;

    if (!resume) {
      return res.status(400).json({ message: "Resume file is required" });
    }

    // Save first, so the application is never lost even if the email fails.
    const application = await Application.create({
      fullName,
      email,
      mobileNumber,
      experience,
      cctc,
      ectc,
      noticePeriod,
      coverLetter,
      resumeUrl: resume.path, // Cloudinary URL from multer-storage-cloudinary
    });

    const e = escapeHtml;
    const html = `
      <h2>New Job Application</h2>
      <p><strong>Name:</strong> ${e(fullName)}</p>
      <p><strong>Email:</strong> ${e(email)}</p>
      <p><strong>Mobile:</strong> ${e(mobileNumber)}</p>
      <p><strong>Experience:</strong> ${e(experience)}</p>
      <p><strong>Current CTC:</strong> ${e(cctc)}</p>
      <p><strong>Expected CTC:</strong> ${e(ectc)}</p>
      <p><strong>Notice Period:</strong> ${e(noticePeriod)}</p>
      <p><strong>Cover Letter:</strong> ${e(coverLetter)}</p>
      <p><strong>Resume:</strong> <a href="${e(resume.path)}">Download resume</a></p>
    `;

    await sendEmail({
      to: HR_EMAIL,
      subject: "New Job Application - " + (fullName || "Candidate"),
      html,
    });

    res.status(200).json({
      message: "Application submitted successfully.",
      id: application._id,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Failed to submit application", error: err.message });
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.status(200).json(applications);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch applications", error: err.message });
  }
};
