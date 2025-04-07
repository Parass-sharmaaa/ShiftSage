
// This script can be run manually to create the profile for vipin@metasage.ai
import { createVipinProfile } from '../createVipinProfile';

createVipinProfile().then(result => {
  console.log(result);
  
  if (result.success) {
    console.log('✅ Profile created successfully');
  } else {
    console.log('❌ Profile creation failed:', result.message);
  }
  
  // Exit the process
  process.exit(result.success ? 0 : 1);
});
