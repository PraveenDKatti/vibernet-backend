import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema(
    {
        videoFile: { type: String, required: true },
        thumbnail: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        duration: { type: Number, required: true },
        views: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
        owner: { type: Schema.Types.ObjectId, ref: "User" },

        //stats
        likesCount: { type: Number, default: 0 },
        dislikesCount: { type: Number, default: 0 },
        commentsCount: { type: Number, default: 0 }
    },
    { timestamps: true }
);


//----- index for best results -----

// Prevent duplicate titles per user
videoSchema.index( { owner: 1, title: 1 } )

// Search videos
videoSchema.index( { title: "text", description: "text" } )

// User's uploaded videos
videoSchema.index( { owner: 1, createdAt: -1, _id: -1 } )

// video feed
videoSchema.index( { isPublished: 1, createdAt: -1, _id: -1 } )

videoSchema.plugin(mongooseAggregatePaginate)

export const Video = mongoose.model("Video", videoSchema)