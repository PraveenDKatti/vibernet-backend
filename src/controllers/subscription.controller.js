import mongoose from "mongoose"
import { Subscription } from "../models/subscription.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { subscribeChannel, unsubscribeChannel } from "../services/subscription.service.js";

const subscribe = asyncHandler(async (req, res) => {

    const { channel } = req.params;

    if (!channel?.trim()) {
        throw new ApiError(400, "Channel username is required");
    }
    
    const result = await subscribeChannel(req.user._id, channel);
    
    return res.status(200).json(
        new ApiResponse(200, result, "Subscribed successfully")
    );

})


const unsubscribe = asyncHandler(async (req, res) => {

    const { channel } = req.params;

    if (!channel?.trim()) {
        throw new ApiError(400, "Channel username is required");
    }

    const result = await unsubscribeChannel(req.user._id, channel);

    return res.status(200).json(
        new ApiResponse(200, result, "Unsubscribed successfully")
    );

})


const getSubscribedChannels = asyncHandler(async (req, res) => {
    const user = req.user._id
    if (!user) return ApiError(402, "access deinied, unidentified user.")
    const subscribedChannels = await Subscription.aggregate([
        { $match: { subscriber: new mongoose.Types.ObjectId(req.user?._id) } },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "channelDetails",
                pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1, description: 1, subscribersCount: 1 } }]
            }
        },
        { $unwind: "$channelDetails" },

        // 3. LOOKUP: Count how many people follow THIS specific channel
        {
            $lookup: {
                from: "subscriptions",
                let: { channelId: "$channel" },
                pipeline: [
                    { $match: { $expr: { $eq: ["$channel", "$$channelId"] } } },
                    { $count: "count" }
                ],
                as: "subscriberData"
            }
        },
        {
            $addFields: {
                subscriberCount: {
                    $ifNull: [{ $arrayElemAt: ["$subscriberData.count", 0] }, 0]
                }
            }
        },
        {
            $project: {
                channelDetails: 1,
                subscriberCount: 1,
                createdAt: 1
            }
        }
    ])

    return res
        .status(200)
        .json(new ApiResponse(200, subscribedChannels, "fetched user subscribed channels successfully"))
})

const getSubscribedFeed = asyncHandler(async (req, res) => {
    const user = req.user._id
    if (!user) return ApiError(402, "access deinied, unidentified user.")
    const feed = await Subscription.aggregate([
        {
            $match: { subscriber: new mongoose.Types.ObjectId(req.user._id) }
        },
        {
            $lookup: {
                from: "videos",
                localField: "channel",
                foreignField: "owner",
                as: "videos",
                pipeline: [
                    { $match: { isPublished: true } },
                    {
                        $project: {
                            thumbnail: 1, title: 1, videoFile: 1, duration: 1, views: 1, createdAt: 1, owner: 1
                        }
                    }
                ],
            }
        },
        { $unwind: "$videos" },
        { $replaceRoot: { newRoot: "$videos" } },
        {
            // Fetches details of the channel creator/owner
            $lookup: {
                from: 'users',
                localField: 'owner',
                foreignField: '_id',
                as: 'ownerDetails',
                pipeline: [{ $project: { username: 1, fullName: 1, avatar: 1 } }]
            }
        },
        { $unwind: "$ownerDetails" },
        { $sort: { createdAt: -1 } }
    ]);

    return res.status(200).json(new ApiResponse(200, feed, "Feed fetched successfully"));
});

export {
    subscribe,
    unsubscribe,
    getSubscribedChannels,
    getSubscribedFeed
}