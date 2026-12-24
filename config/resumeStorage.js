// config/resumeStorage.js
const path = require("path");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary");

// Every resume gets its own public_id, so uploads never overwrite each other.
const resumePublicId = (file) => {
  const ext = path.extname(file.originalname || "").toLowerCase() || ".pdf";
  const base =
    path
      .basename(file.originalname || "resume", ext)
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "resume";
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `${base}-${unique}${ext}`; // raw files keep the extension in the id
};

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "resumes",
    resource_type: "raw",
    public_id: resumePublicId(file),
  }),
});

const isPdf = (file) =>
  file.mimetype === "application/pdf" ||
  (file.originalname || "").toLowerCase().endsWith(".pdf");

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (isPdf(file)) return cb(null, true);
    const err = new Error("Only PDF resumes are accepted");
    err.status = 400;
    cb(err);
  },
});

module.exports = upload;
