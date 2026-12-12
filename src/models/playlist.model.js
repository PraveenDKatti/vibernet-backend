import mongoose, {Schema} from "mongoose";

const playlistSchema = new Schema({
    name:{
        type:String,
        required:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    visibility:{
        type:String,
        required:true
    },
    videos:[
        {
            type:Schema.Types.ObjectId,
            ref:"Video"
        }
    ]
},{timestamps:true})


//index

playlistSchema.index( {owner: 1, createdAt: -1 })

export const Playlist = mongoose.model("Playlist", playlistSchema)