require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const rows = [
["Aarav Mehta","23-27","Private job","IT","Never","Non-smoker","Vegetarian"],
["Rohan Sharma","23-27","Private job","Finance","Occasionally","Non-smoker","Non-vegetarian"],
["Karan Singh","28-35","Business","Finance","Drinks","Smoker","Non-vegetarian"],
["Neha Verma","18-22","Student","Design","Never","Non-smoker","Vegetarian"],
["Vikram Joshi","23-27","Government","Engineering","Occasionally","Occasionally","No preference"],
["Priya Nair","23-27","Private job","Healthcare","Never","Non-smoker","Vegan"],
["Aditya Rao","28-35","Private job","IT","Occasionally","Non-smoker","Vegetarian"],
["Mohit Jain","18-22","Student","IT","Never","Non-smoker","Vegetarian"],
["Sahil Khan","23-27","Freelancer","Design","Drinks","Occasionally","Non-vegetarian"],
["Ishita Gupta","35+","Government","Education","Never","Non-smoker","Vegetarian"]
].map(a => ({name:a[0],age:a[1],job:a[2],field:a[3],drink:a[4],smoke:a[5],diet:a[6]}));
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await User.insertMany(rows);
  console.log("Added " + rows.length + " profiles");
  process.exit();
})();