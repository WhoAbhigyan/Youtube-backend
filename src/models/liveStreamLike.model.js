import mongoose,{Schema} from 'mongoose'

const liveStreamLikeSchema=new Schema(
    {
        user:{
            type:Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        liveStream:{
            type:Schema.Types.ObjectId,
            ref:"LiveStream",
            required:true
        }
    },
    {
        timestamps:true
    }
)
liveStreamLikeSchema.index({user:1,liveStream:1},{unique:true})

const LiveStreamLike=mongoose.model("LiveStreamLike",liveStreamLikeSchema);
export {LiveStreamLike};