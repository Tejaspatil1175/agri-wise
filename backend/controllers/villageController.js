import Village from '../models/Village.js';

export const addVillageData = async (req, res) => {
    try {
        const { village, farmers } = req.body;

        // Check if village already exists
        const existingVillage = await Village.findOne({ name: village });
        if (existingVillage) {
            return res.status(400).json({
                success: false,
                message: "Village already exists"
            });
        }

        // Create new village entry
        const newVillage = new Village({
            name: village,
            farmers: farmers
        });

        await newVillage.save();

        res.status(201).json({
            success: true,
            message: "Village data added successfully",
            data: newVillage
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}; 