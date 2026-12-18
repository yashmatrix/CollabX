import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import { nanoid } from 'nanoid';

export const ROLES = ['editor', 'viewer']

const collaboratorSchema = new Schema(
    {
        user : {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        role: {
            type: String,
            enum: ROLES,
            default: 'editor'
        }
    },
    {
        timestamps: true
    }
)


const projectSchema = new Schema(
    {
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        title: {
            type: String,
            required: true,
            index: true
        },
        collaborators: [collaboratorSchema],

        shareToken: { type: String, unique: true, index: true, default: () => nanoid(21) },
        shareEnabled: { type: Boolean, default: true },
        shareRole: { type: String, enum: ROLES, default: 'editor' }, // role granted via link

        audio_participants: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        shareSlug: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
)

// Fast lookup for "projects I'm part of" on the dashboard
projectSchema.index({ 'collaborators.user': 1 });

// Returns 'owner' | 'editor' | 'viewer' | null
projectSchema.methods.getRole = function (userId) {
    const id = String(userId);
    if (String(this.owner) === id) return 'owner';
    const c = this.collaborators.find((c) => String(c.user) === id);
    return c ? c.role : null;
}

projectSchema.methods.regenerateToken = function () {
  this.shareToken = nanoid(21);
  return this.save();
};


projectSchema.plugin(mongooseAggregatePaginate)

export const Project = mongoose.model("Project", projectSchema)