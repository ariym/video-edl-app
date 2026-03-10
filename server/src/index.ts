import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { filesRouter } from './routes/files.js';
import { videoRouter } from './routes/video.js';
import { edlRouter } from './routes/edl.js';
import { thumbnailRouter } from './routes/thumbnail.js';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

app.use(cors());
app.use(express.json());

app.use('/api/files', filesRouter);
app.use('/api/video', videoRouter);
app.use('/api/edl', edlRouter);
app.use('/api/thumbnail', thumbnailRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
