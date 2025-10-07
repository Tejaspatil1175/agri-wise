import mongoose from 'mongoose';

const plantScanSchema = new mongoose.Schema({
    commonName: String,
    scientificName: String,
    family: String,
    description: String,
    careInstructions: String,
    imageUrl: String,
    scanDate: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('PlantScan', plantScanSchema); 