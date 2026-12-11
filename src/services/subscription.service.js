import mongoose from 'mongoose'
import { Subscription } from '../models/subscription.model.js'
import { User } from '../models/user.model.js'

const subscribeChannel = async (subscriberId, channelUsername) => {

    const channelUser = await User.findOne({ username: channelUsername });

    if (!channelUser) {
        throw new Error(404, "Channel not found");
    }

    const existingSubscription = await Subscription.findOne({
        subscriber: subscriberId,
        channel: channelUser._id
    });

    if (existingSubscription) {
        throw new Error(409, "Already subscribed to this channel")
    }

    await Subscription.create({
        subscriber: subscriberId,
        channel: channelUser._id
    })

    await mongoose.model('User').findByIdAndUpdate(
        channelUser._id, 
        { $inc: { subscribersCount: 1 } }
    )

    return { subscribed: true }
}

const unsubscribeChannel = async (subscriberId, channelUsername) => {
    
    const { channelUser } = await User.findOne({ username: channelUsername})
    if (!channelUser) {
        throw new Error(404, "Channel not found");
    }

    const subscription = await Subscription.findOneAndDelete({
        subscriber: subscriberId,
        channel: channelUser._id
    })

    if (!subscription) {
        throw new ApiError(404, "You are not subscribed to this channel");
    }

    await mongoose.model('User').findByIdAndUpdate(
        channelId, 
        { $dec: { subscribersCount: 1} }
    )

    return { subscribed: false }
}


export {
    subscribeChannel,
    unsubscribeChannel,
}