import Contact from '../models/contact.js';

export const submitContactForm = async (req, res) => {
    try {
        const { name, phone, email, message } = req.body;
        
        // Basic validation
        if (!name || !phone || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // Create new contact entry
        const newContact = new Contact({
            name,
            phone,
            email,
            message
        });

        // Save to database
        await newContact.save();

        res.status(201).json({
            success: true,
            message: 'Thank you for contacting us! We will get back to you soon.',
            data: newContact
        });

    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting contact form',
            error: error.message
        });
    }
};
