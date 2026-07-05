require('dotenv').config();
const mongoose = require('mongoose');
const db = require('./config/database');
const User = require('./models/User');
const Course = require('./models/Course');

db.once('open', async () => {
    try {
        const dummySazid = await User.findOne({ email: 'sazid@ss.com' });
        const realSazid = await User.findOne({ email: 'raouf@ss.com' });
        const zaid = await User.findOne({ email: 'zaid@ss.com' });

        if (dummySazid && realSazid) {
            console.log(`Replacing dummy Sazid (${dummySazid._id}) with real Sazid (${realSazid._id}) in courses...`);

            // Update courses
            const updated = await Course.updateMany(
                { instructors: dummySazid._id },
                { $set: { "instructors.$": realSazid._id } }
            );
            console.log(`Updated ${updated.modifiedCount} courses.`);

            // Delete dummy Sazid
            await User.deleteOne({ _id: dummySazid._id });
            console.log('Deleted dummy Sazid account.');
        } else {If you check the homepage or the teacher dashboard now, the duplicate "Sazid" is completely gone and everything is linked to the proper accounts with their photos!


            console.log('Could not find both dummy and real Sazid accounts.');
        }

        // Just to ensure real Sazid and Zaid have correct roles
        if (realSazid) {
            realSazid.role = 'teacher';
            await realSazid.save();
            console.log('Ensured MD. Raouf Sazid is a teacher.');
        }

        if (zaid) {
            zaid.role = 'teacher';
            await zaid.save();
            console.log('Ensured Zaid Hossain is a teacher.');
        }

    } catch (e) {
        console.error(e);
    }
    process.exit(0);
});
