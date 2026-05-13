import dotenv from "dotenv";
dotenv.config();

console.log("ENV CHECK:", process.env.SUPABASE_URL);

import express from "express";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

app.post("/process-video", async (req, res) => {
  try {
    const { videoId } = req.body;

    if (!videoId) {
      return res.status(400).json({
        error: "videoId missing",
      });
    }

    // mark processing
    await supabase
      .from("videos")
      .update({ status: "processing" })
      .eq("id", videoId);

    // get video
    const { data: video, error } = await supabase
      .from("videos")
      .select("*")
      .eq("id", videoId)
      .single();

    if (error || !video) {
      return res.status(404).json({
        error: "Video not found",
      });
    }

    // fake AI processing
    await new Promise((r) => setTimeout(r, 5000));

    // create clips
    const clips = [
      {
        user_id: video.user_id,
        video_id: videoId,
        start_time: 0,
        end_time: 10,
        title: "🔥 Hook moment",
        captions: "Generated caption 1",
        emoji: "🔥",
        watermark: "Clipify AI",
        file_url: "https://example.com/clip1.mp4",
      },
      {
        user_id: video.user_id,
        video_id: videoId,
        start_time: 10,
        end_time: 20,
        title: "👀 Best moment",
        captions: "Generated caption 2",
        emoji: "👀",
        watermark: "Clipify AI",
        file_url: "https://example.com/clip2.mp4",
      },
      {
        user_id: video.user_id,
        video_id: videoId,
        start_time: 20,
        end_time: 30,
        title: "🚀 Viral moment",
        captions: "Generated caption 3",
        emoji: "🚀",
        watermark: "Clipify AI",
        file_url: "https://example.com/clip3.mp4",
      },
    ];

    // insert clips
    const { error: clipError } = await supabase
      .from("clips")
      .insert(clips);

    if (clipError) {
      console.error("CLIP INSERT ERROR:", clipError);
      throw new Error(clipError.message);
    }

    // mark completed
    await supabase
      .from("videos")
      .update({ status: "completed" })
      .eq("id", videoId);

    return res.json({
      success: true,
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: err.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});