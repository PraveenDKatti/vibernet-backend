import mongoose, { isValidObjectId } from "mongoose"
import { User } from '../models/user.model.js'
import { Playlist } from "../models/playlist.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const { name, visibility } = req.body

    //TODO: create playlist
    if (!(name || !visibility)) throw new ApiError(401, "all fields required")

    const playlist = await Playlist.create({
        name,
        visibility,
        owner: req.user._id,
        videos: []
    })

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "playlist created successfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    //TODO: get user playlists

    const { username } = req.params
    let channelId = ""

    if (username) {
        const user = await User.findOne({ username });
        console.log("channelfound");

        if (!user) {
            throw new ApiError(404, "Channel not found");
        }
        channelId = user._id
    } else {
        channelId = req.user._id
    }

    let pipeline = []

    if(channelId !== req.user._id) {
        pipeline.push({ $match: { owner: new mongoose.Types.ObjectId(channelId), visibility: 'public' } })
    }else{
        pipeline.push({ $match: { owner: new mongoose.Types.ObjectId(channelId) } })
    }

    pipeline.push(...[
        { $sort: { createdAt: -1 } },
        {
            $lookup: {
                from: 'videos',
                localField: 'videos',
                foreignField: '_id',
                as: 'videos',
                pipeline: [
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'owner',
                            foreignField: '_id',
                            as: 'owner',
                            pipeline: [{ $project: { fullName: 1, username: 1, avatar: 1, subscribersCount: 1 } }]
                        },
                    },
                    { $addFields: { owner: { $first: '$owner' } } }
                ]
            }
        }
    ])


    if (!isValidObjectId(channelId)) throw new ApiError(400, "Invalid User Id")

    const playlists = await Playlist.aggregate(pipeline)

    return res
        .status(200)
        .json(new ApiResponse(200, playlists, "playlist fetched successfully"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    //TODO: get playlist by id
    const { playlistId } = req.params
    if (!isValidObjectId(playlistId)) throw new ApiError(400, "Invalid Playlist Id")

    const playlist = await Playlist.findById(playlistId)

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "playlist fetched successfully"))

})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

    if (!isValidObjectId(playlistId) && !isValidObjectId(videoId)) throw new ApiError(400, "Invalid playlist or video id")

    const playlist = await Playlist.findByIdAndUpdate(
        playlistId,
        { $addToSet: { videos: videoId } },
        { new: true }
    )

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "video added to playlist"))

})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params
    // TODO: remove video from playlist
    if (!isValidObjectId(playlistId) && !isValidObjectId(videoId)) throw new ApiError(400, "Invalid playlist or video id")

    const playlist = await Playlist.findByIdAndUpdate(
        playlistId,
        { $pull: { videos: videoId } },
        { new: true }
    )

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "removed video from playlist"))


})

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params
    // TODO: delete playlist
    if (!isValidObjectId(playlistId)) throw new ApiError(400, "Invalid playlist Id")
    await Playlist.findByIdAndDelete(playlistId)

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "playlist deleted successfully"))
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params
    const { name, visibility } = req.body
    //TODO: update playlist
    if (!isValidObjectId(playlistId)) throw new ApiError(400, "Invalid playlist Id")

    const playlist = await Playlist.findById(playlistId)
    if (!playlist) throw new ApiError(404, "Playlist Not Found")

    if (name) { playlist.name = name }
    if (visibility) { playlist.visibility = visibility }
    await playlist.save()

    return res
        .status(200)
        .json(new ApiResponse(200, playlist, "updated playlist successfully."))

})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}
