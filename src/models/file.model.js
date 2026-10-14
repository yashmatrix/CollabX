import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const fileSchema = new Schema(
    {
        project: {
            type: Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },
        parent: {
            type: Schema.Types.ObjectId,
            ref: "File",
            default: null
        },
        type: {
            type: String,
            enum: ["file", "folder"],
            default: "file"
        },
        filename: {
            type: String,
            required: true
        },
        path: {
            type: String,
            required: true
        },
        content: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

fileSchema.index({ project: 1, parent: 1, filename: 1 }, { unique: true });
fileSchema.index({ project: 1, path: 1 });

fileSchema.plugin(mongooseAggregatePaginate);

export const File = mongoose.model("File", fileSchema);