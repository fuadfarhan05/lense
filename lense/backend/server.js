const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');

const app = express();
app.use(cors());

const storage = multer.memoryStorage();
const upload = multer({ storage });


app.post('/uploads', upload.single('pdfFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        console.log("file received");
        const data = await pdfParse(req.file.buffer);

        // Regex for lines that start with a number (1., 2.) OR a bullet (-, *, •)
        const bulletRegex = /^[\t ]*(?:\d+\.\s+|[-*•]\s+)(.*)$/gm;
        const matches = [...data.text.matchAll(bulletRegex)];
        const items = matches.map(m => m[1].trim());

        //JSON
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
        console.log(resjson);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error processing PDF' });
    }
});

const port = 8000;
app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
