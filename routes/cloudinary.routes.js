const express = require('express');
const router = express.Router();

const upload = require('../middleware/quillUpload');
const path = require('path');

const admindb = require('../models/adminDB')
const authMiddleware = require('../middleware/adminChecker')

const cloudinary = require('../config/cloud_key');



router.post("/upload-image", authMiddleware, upload.single("image"), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No image file was provided." });
        }

        const cloudUpload = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({
                folder: "BlogImage",
                public_id: path.parse(req.file.originalname).name,
                transformation: [
                    { width: 800, height: 600, format: "webp", quality: "auto" }
                ],
                resource_type: "image",
                secure: true,
                timeout: 120000
            }, (error, result) => {
                if (error) return reject(error);
                resolve(result);
            });

            stream.end(req.file.buffer);
        });

        return res.json({ success: true, url: cloudUpload.secure_url });
    } catch (error) {
        console.error("Cloudinary image upload failed:", error);
        error.statusCode = 502;
        error.message = `Image upload failed: ${error.message || "Cloudinary is unavailable"}`;
        return next(error);
    }
});

router.post("/admin/details/uploader-img",upload.single("profile"), authMiddleware,async (req,res, next)=>{
    const cloudUpload = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`, {
        asset_folder: "BlogProfileImage",
        public_id: path.parse(req.file.originalname).name,
        transformation: [
            { width: 400, height: 500, format: "webp",quality: "auto" }
        ],
        resource_type: "image",
        secure: true,
    });
    const imageUrl = cloudUpload.secure_url;
    const admin = await admindb.findOne({_id: req.adminID});
    if(!admin) return res.status(404).redirect('/admin/login');

    admin.adminImage = imageUrl;
    await admin.save();
    res.redirect('/admin/details');

})



module.exports = router;