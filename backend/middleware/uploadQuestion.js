// middleware/uploadQuestion.js
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        return {
            folder: 'active-classroom/qna',
            transformation: [{ width: 1200, height: 900, crop: 'limit' }],
        };
    },
});

const uploadQuestion = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
    fileFilter: (req, file, cb) => {
        const types = /jpeg|jpg|png|webp/;
        const ext = file.originalname.toLowerCase().split('.').pop();
        if (types.test(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed'));
        }
    }
});

module.exports = uploadQuestion;
