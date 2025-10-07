import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';

const supervisorSchema = new mongoose.Schema({
    supervisorId: {
        type: String,
        required: [true, 'Supervisor ID is required'],
        unique: true,
        trim: true,
        match: [/^SP-\d{3}$/, 'Please enter a valid supervisor ID (e.g., SP-001)']
    },
    supervisorName: {
        type: String,
        required: [true, 'Supervisor name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        minlength: [5, 'Username must be at least 5 characters long'],
        maxlength: [20, 'Username cannot exceed 20 characters']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false
    },
    recoveryEmail: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true
    },
    nic: {
        type: String,
        required: [true, 'NIC is required'],
        trim: true,
        match: [/^[0-9]{9}[VvXx]?$|^[0-9]{12}$/, 'Please enter a valid NIC number']
    }
}, {
    timestamps: true,
    versionKey: false
});
// Hash password before saving
supervisorSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare passwords
supervisorSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

const Supervisor = mongoose.model('Supervisor', supervisorSchema);

export default Supervisor;