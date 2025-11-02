import mongoose from 'mongoose';
import { seedUsers } from './seed-users';
import { seedOpportunities } from './seed-opportunities';
import Application from '../api/modules/applications/applications.model';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for database seeding');

    // Run seeds in order
    console.log('\n=== Starting Database Seeding ===\n');

    console.log('Seeding Users...');
    const users = await seedUsers();
    console.log('✓ Users seeded successfully\n');

    console.log('Seeding Opportunities...');
    const opportunities = await seedOpportunities();
    console.log('✓ Opportunities seeded successfully\n');

    // Create applications
    console.log('Creating applications...');
    await Application.deleteMany({});
    
    const applicationData = [
      {
        user: users.volunteers[0]._id,
        opportunity: opportunities[0]._id,
        content: "I am passionate about environmental education and have experience teaching in schools.",
        skills: ['Teaching', 'Environmental Knowledge', 'Public Speaking'],
        viewed: true,
        accepted: true,
        status: 'accepted'
      },
      {
        user: users.volunteers[1]._id,
        opportunity: opportunities[1]._id,
        content: "I have experience in community gardening and sustainable practices.",
        skills: ['Gardening', 'Community Outreach'],
        viewed: false,
        accepted: false,
        status: 'pending'
      },
      {
        user: users.volunteers[2]._id,
        opportunity: opportunities[2]._id,
        content: "I'm a professional developer and would love to teach coding to kids.",
        skills: ['Programming', 'Teaching', 'Web Development'],
        viewed: true,
        accepted: false,
        status: 'rejected'
      }
    ];

    const applications = await Application.insertMany(applicationData);

    console.log('=== Database Seeding Completed ===');
    console.log(`
Summary:
- ${users.ngos.length} NGO users created
- ${users.volunteers.length} Volunteer users created
- ${opportunities.length} Opportunities created
- ${applications.length} Applications created
`);

    // Close database connection
    await mongoose.disconnect();
    console.log('MongoDB connection closed');

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// If running this script directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Database seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database seeding failed:', error);
      process.exit(1);
    });
}