import mongoose from 'mongoose';

const farmerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    crops: [{
        name: String,
        area: String
    }]
});

const villageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    farmers: [farmerSchema]
});

export default mongoose.model('Village', villageSchema); 