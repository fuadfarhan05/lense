const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');

const app = express();
app.use(cors());
app.use(express.json()); // allow JSON body parsing

// Multer setup for file upload (in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage });

app.post('/uploads', upload.single('pdfFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        console.log("File received:", req.file.originalname);

        const data = await pdfParse(req.file.buffer);

        // Regex for lines that start with a number (1., 2.) OR a bullet (-, *, •)
        const bulletRegex = /^[\t ]*(?:\d+\.\s+|[-*•]\s+)(.*)$/gm;
        const matches = [...data.text.matchAll(bulletRegex)];
        const items = matches.map(m => m[1].trim());

        // JSON response
        const resjson = {
            metadata: {
                fileName: req.file.originalname,
                fileSize: req.file.size,
                pageCount: data.numpages,
                info: data.info
            },
            bullet: items,
            rawText: data.text
        };

        res.json(resjson);
        console.log("Processed PDF:", resjson.metadata.fileName);

    } catch (error) {
        console.error("Error processing PDF:", error);
        res.status(500).json({ error: 'Error processing PDF' });
    }
});

// ✅ IMPORTANT: Use Render's PORT, fallback to 8000 locally
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`✅ Server listening at http://localhost:${PORT}`);
});
