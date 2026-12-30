import crypto from 'crypto';
import {LiveStream} from '../models/liveStream.model.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {LiveStreamLike} from '../models/liveStreamLike.model.js';
import mongoose from 'mongoose';

//Create a live stream
const createLiveStream=asyncHandler(async(req,res)=>{
    const {title,description}=req.body;
    if(!title || !description){
        throw new ApiError(400,"Title and description are required");
    }

    //Generate a random stream key for the live stream
    const streamKey=crypto.randomBytes(32).toString("hex")

    //Hash the stream key
    const streamKeyHash=crypto
         .createHash("sha256")
         .update(streamKey)
         .digest("hex")

    const streamData=await LiveStream.create({
        owner:req.user._id,
        title:title.trim(),
        description:description.trim() || "",
        streamKeyHash
    })

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                liveStream:streamData,
                streamKey
            },
            "Live stream created successfully"
        )
    )
})

//start live stream
const startLiveStream=asyncHandler(async(req,res)=>{
    const {streamId}=req.params;
    const liveStream=await LiveStream.findById(streamId);
    if(!liveStream){
        throw new ApiError(404,"Live stream not found");
    }

    if(liveStream.owner.toString()!==req.user._id.toString()){
        throw new ApiError(403,"You are not authorized to start this live stream");
    }

    if(liveStream.status!=="created" && liveStream.status !== "scheduled"){
        throw new ApiError(400,"Live stream is not in a state that can be started");
    }

    liveStream.status="live";
    liveStream.startedAt=new Date();
    await liveStream.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            liveStream,
            "Live stream started successfully"
        )
    )
})

//end live stream
const endLiveStream=asyncHandler(async(req,res)=>{
    const {streamId}=req.params;
    const liveStream=await LiveStream.findById(streamId);
    if(!liveStream){
        throw new ApiError(404,"Live stream not found");
    }
    if(liveStream.owner.toString()!==req.user._id.toString()){
        throw new ApiError(403,"You are not authorized to end this live stream");
    }
    if(liveStream.status!=="live"){
        throw new ApiError(400,"Live stream is not in a state that can be ended");
    }
    
    liveStream.status="ended";
    liveStream.endedAt=new Date();
    liveStream.durationSeconds=Math.floor((liveStream.endedAt-liveStream.startedAt)/1000);
    await liveStream.save();
    return res.status(200).json(
        new ApiResponse(
            200,
            liveStream,
            "Live stream ended successfully"
        )
    )
})

//Get all live streams
const getAllLiveStreams=asyncHandler(async(req,res)=>{
    const {page=1,limit=20}=req.query;
    const pageNumber=parseInt(page);
    const limitNumber=parseInt(limit);
    const skip=(pageNumber-1)*limitNumber;
    if(pageNumber<1 || 
        !Number.isInteger(pageNumber) ||
        limitNumber<1 || 
        !Number.isInteger(limitNumber) 
        || limitNumber>100){
        throw new ApiError(400,"Page and limit must be positive integers");
    }   

    const liveStreams=await LiveStream.find({status:"live"})
                            .sort({startedAt:-1})
                            .populate("owner","fullName avatar.url")
                            .select("-streamKeyHash")
                            .skip(skip)
                            .limit(limitNumber);
    
    const totalLiveStreams=await LiveStream.countDocuments({status:"live"});
    const totalPages=Math.ceil(totalLiveStreams/limitNumber);
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                liveStreams,
                pagination:{
                    page:pageNumber,
                    limit:limitNumber,
                    totalPages,
                    totalLiveStreams
                }
            },
            "Live streams fetched successfully"
        )
    )
})

//get live stream by id
const getLiveStreamById=asyncHandler(async(req,res)=>{
    const {streamId}=req.params;
    const liveStream=await LiveStream.findById(streamId)
                            .populate("owner","fullName avatar.url")
                            .select("-streamKeyHash");
    if(!liveStream){
        throw new ApiError(404,"Live stream not found");
    }
    return res.status(200).json(
        new ApiResponse(
            200,
            liveStream,
            "Live stream fetched successfully"
        )
    )
})

//ScheduleLiveStream
const scheduleLiveStream=asyncHandler(async(req,res)=>{
    const {streamId}=req.params;
    const {scheduledAt}=req.body;
    const scheduledDate=new Date(scheduledAt);

    if(!scheduledAt || isNaN(scheduledDate.getTime())){
        throw new ApiError(400,"Scheduled date is required and must be a valid date");
    }

    if (scheduledDate <= new Date()) {
        throw new ApiError(400, "Scheduled date must be in the future");
    }

    const liveStream=await LiveStream.findById(streamId);

    if(!liveStream){
        throw new ApiError(404,"Live stream not found");
    }

    if(liveStream.owner.toString()!==req.user._id.toString()){
        throw new ApiError(403,"You are not authorized to schedule this live stream");
    }

    if(liveStream.status!=="created" && liveStream.status!=="scheduled"){
        throw new ApiError(400,"Live stream is not in a state that can be scheduled");
    }

    liveStream.status="scheduled";
    liveStream.scheduledAt=scheduledDate;
    await liveStream.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            liveStream,
            "Live stream scheduled successfully"
        )
    )
})

//get all scheduled live streams
const getScheduledLiveStreams=asyncHandler(async(req,res)=>{
    const {page=1,limit=20}=req.query;
    const pageNumber=parseInt(page);
    const limitNumber=parseInt(limit);
    const skip=(pageNumber-1)*limitNumber;

    if(pageNumber<1 || 
        !Number.isInteger(pageNumber) ||
        limitNumber<1 || 
        !Number.isInteger(limitNumber) 
        || limitNumber>100){
        throw new ApiError(400,"Page and limit must be positive integers");
    }
    const scheduledLiveStreams=await LiveStream.find({status:"scheduled"})
                                    .sort({scheduledAt:1})
                                    .populate("owner","fullName avatar.url")
                                    .select("-streamKeyHash")
                                    .skip(skip)
                                    .limit(limitNumber);
    const totalScheduledLiveStreams=await LiveStream.countDocuments({status:"scheduled"});
    const totalPages=Math.ceil(totalScheduledLiveStreams/limitNumber);
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                scheduledLiveStreams,
                pagination:{
                    page:pageNumber,
                    limit:limitNumber,
                    totalPages,
                    totalScheduledLiveStreams
                }
            },
            "Scheduled live streams fetched successfully"
        )
    )
})

//Like a live stream
const likeLiveStream=asyncHandler(async(req,res)=>{
    const {streamId}=req.params;

    if(!mongoose.isValidObjectId(streamId)){
        throw new ApiError(400,"Invalid Stream id")
    }

    const liveStream=await LiveStream.findById(streamId)
    if(!liveStream){
        throw new ApiError(404,"Live stream is not found")
    }

    const alreadyLiked=await LiveStreamLike.findOne({
        user:req.user._id,
        liveStream:streamId
    })
    if(alreadyLiked){
         throw new ApiError(400,"You have already liked this live stream");
    }
    
    const like=await LiveStreamLike.create({
        user:req.user._id,
        liveStream:streamId
    })
    
    const updatedLiveStream=await LiveStream.findByIdAndUpdate(
        streamId,
        {
            $inc:{
                likesCount:1    
            }
        },
        {
            new:true
        }
    )
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                likesCount:updatedLiveStream.likesCount
            },
            "Live stream liked successfully"
        )
    )
})
export{createLiveStream,
        startLiveStream,
        endLiveStream,
        getAllLiveStreams,
        getLiveStreamById,
        scheduleLiveStream,
        getScheduledLiveStreams,
        likeLiveStream
    }