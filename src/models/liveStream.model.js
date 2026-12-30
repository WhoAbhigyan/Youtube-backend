import mongoose,{Schema} from 'mongoose'
const liveStreamSchema=new Schema(
    {
        //User who screated the live stream
        owner:{
            type:Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        title:{
            type:String,
            required:true,
            trim:true,
            maxlength:120
        },
        description:{
            type:String,
            trim:true,
            default:"",
            maxlength:2500
        },
        thumbail:{
            url:{
                type:String,//cloudinary url
            },
            public_id:{
                type:String
            }
        },
        //Stream lifecycle status
        status:{
            type:String,
            enum:["created","scheduled","live","ended"],
            default:"created"
        },
        //Stream key hash
        streamKeyHash:{
            type:String,
            required:true,
            unique:true,
            select:false
        },
        //Stream timing
        scheduledAt: {
         type: Date,
         default: null
        },
        startedAt:{
            type:Date,
            default:null
        },
        endedAt:{
            type:Date,
            default:null
        },
        durationSeconds:{
            type:Number,
            default:0,
            min:0
        },
        //Stream stats
        totalViews:{
            type:Number,
            default:0,
            min:0
        },
        peakViewers:{
            type:Number,
            default:0,
            min:0
        },
        likesCount:{
            type:Number,
            default:0,
            min:0
        }
    },
    {
        timestamps:true
    }
)
// Finding live streams efficiently
liveStreamSchema.index({status:1,startedAt:-1})
// Finding streams created by a particular user
liveStreamSchema.index({owner:1,startedAt:-1})
const LiveStream=mongoose.model("LiveStream",liveStreamSchema);
export {LiveStream}