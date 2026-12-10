import mongoose,{Schema} from "mongoose";

const subscriptionSchema = new Schema({
    subscriber:{
        type: Schema.Types.ObjectId,  //a person who is subscribing
        ref:"User"
    },
    channel:{
        type:Schema.Types.ObjectId,  //one whom "subscriber" is subscribing
        ref:"User" 
    }
},{timestamps:true})

subscriptionSchema.index(
    { subscriber: 1, channel: 1 },
    { unique: true }
);

export const Subscription = mongoose.model("Subscription",subscriptionSchema)