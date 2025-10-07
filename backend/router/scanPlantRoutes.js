import express from 'express';
import PlantScan from '../models/PlantScan.js';
import fetch from 'node-fetch';
import { v2 as cloudinary } from 'cloudinary';

const router = express.Router();

// Test route
router.get('/test', (req, res) => {
    console.log('Test route hit');
    res.json({
        success: true,
        message: "Plant scan test route working"
    });
});

// Get scan history
router.get('/history', async (req, res) => {
    try {
        const history = await PlantScan.find().sort({ scanDate: -1 });
        res.status(200).json({
            success: true,
            history
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// API configuration
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const API_KEY = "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";

// Analyze plant route
router.post('/analyze', async (req, res) => {
    try {
        let imageUrl;
        
        // Handle direct file upload
        if (req.files && req.files.image) {
            const file = req.files.image;
            // Upload to Cloudinary
            const result = await cloudinary.uploader.upload(file.tempFilePath, {
                folder: 'plant-scans'
            });
            imageUrl = result.secure_url;
        }
        // Handle base64 image or URL
        else if (req.body.imageUrl) {
            imageUrl = req.body.imageUrl;
        }
        else {
            return res.status(400).json({
                success: false,
                message: "Image file or URL is required"
            });
        }

        // Prepare the message for plant analysis
        const messages = [
            {
                role: "user",
                content: [
                    {
                        type: "image_url",
                        image_url: { url: imageUrl }
                    },
                    {
                        type: "text",
                        text: "Analyze this plant and provide detailed information including: common name, scientific name, family, description, growth requirements, uses, possible diseases, and care instructions. Format the response as clean JSON without markdown formatting."
                    }
                ]
            }
        ];

        // Make API call to plant analysis service
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:5008",
                "X-Title": "Plant Analysis App"
            },
            body: JSON.stringify({
                model: "google/gemini-2.0-flash-lite-001",
                messages: messages
            })
        });

        const data = await response.json();
        
        // Parse the AI response and clean it up
        let plantData;
        try {
            let content = data.choices[0].message.content;
            
            // Remove markdown formatting if present
            if (content.startsWith('```json')) {
                content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
            }
            
            // Remove any other markdown artifacts
            content = content.replace(/```/g, '');
            
            plantData = JSON.parse(content);

            // Convert care instructions object to string
            const careInstructionsString = Object.entries(plantData.care_instructions || {})
                .map(([key, value]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}`)
                .join('\n');

            // Save to database
            const plantScan = new PlantScan({
                commonName: plantData.common_name,
                scientificName: plantData.scientific_name,
                family: plantData.family,
                description: plantData.description?.general || plantData.description,
                growthRequirements: JSON.stringify(plantData.growth_requirements),
                uses: JSON.stringify(plantData.uses),
                diseases: JSON.stringify(plantData.possible_diseases),
                careInstructions: careInstructionsString,
                imageUrl
            });
            await plantScan.save();

            // Format the response
            const formattedResponse = {
                commonName: plantData.common_name,
                scientificName: plantData.scientific_name,
                family: plantData.family,
                description: plantData.description,
                growthRequirements: plantData.growth_requirements,
                uses: plantData.uses,
                diseases: plantData.possible_diseases,
                careInstructions: plantData.care_instructions
            };

            res.status(200).json({
                success: true,
                result: formattedResponse
            });

        } catch (error) {
            console.error('Error parsing plant data:', error);
            console.log('Raw content:', data.choices[0].message.content);
            return res.status(500).json({
                success: false,
                message: "Failed to parse plant analysis data",
                error: error.message
            });
        }

    } catch (error) {
        console.error('Error in analyze route:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Test accuracy endpoint
router.post('/test-accuracy', async (req, res) => {
    try {
        const { testCases } = req.body;

        if (!testCases || !Array.isArray(testCases)) {
            return res.status(400).json({
                success: false,
                message: "Test cases array is required"
            });
        }

        const results = [];
        let correctPredictions = 0;
        let totalTests = 0;

        for (const testCase of testCases) {
            const { imageUrl, expectedResult } = testCase;

            // Make API call to plant analysis service
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:5008",
                    "X-Title": "Plant Analysis App"
                },
                body: JSON.stringify({
                    model: "google/gemini-2.0-flash-lite-001",
                    messages: [
                        {
                            role: "user",
                            content: [
                                {
                                    type: "image_url",
                                    image_url: { url: imageUrl }
                                },
                                {
                                    type: "text",
                                    text: "Analyze this plant and provide detailed information including: common name, scientific name, family, description, growth requirements, uses, possible diseases, and care instructions. Format the response as clean JSON without markdown formatting."
                                }
                            ]
                        }
                    ]
                })
            });

            const data = await response.json();
            let modelResult;
            
            try {
                let content = data.choices[0].message.content;
                
                // Remove markdown formatting if present
                if (content.startsWith('```json')) {
                    content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');
                }
                content = content.replace(/```/g, '');
                
                modelResult = JSON.parse(content);
            } catch (error) {
                console.error('Error parsing model response:', error);
                results.push({
                    imageUrl,
                    expected: expectedResult,
                    actual: "Failed to parse model response",
                    isCorrect: false
                });
                continue;
            }

            // Compare results
            const isCorrect = modelResult.common_name === expectedResult.commonName &&
                             modelResult.scientific_name === expectedResult.scientificName;

            results.push({
                imageUrl,
                expected: expectedResult,
                actual: {
                    commonName: modelResult.common_name,
                    scientificName: modelResult.scientific_name
                },
                isCorrect
            });

            if (isCorrect) {
                correctPredictions++;
            }
            totalTests++;
        }

        const accuracy = (correctPredictions / totalTests) * 100;

        res.status(200).json({
            success: true,
            accuracy: `${accuracy.toFixed(2)}%`,
            totalTests,
            correctPredictions,
            results
        });

    } catch (error) {
        console.error('Error in test-accuracy route:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router; 