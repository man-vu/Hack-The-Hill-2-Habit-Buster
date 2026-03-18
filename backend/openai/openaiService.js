
const OpenAI = require('openai')
const dotenv = require("dotenv");
const PromptGenerator = require("./prompts")
const ErrorHandler = require("./errorHandler")

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to generate a tailored plan based on user input
async function generatePlan(request, behavior) {
  try {
    let prompt = PromptGenerator.generatePlanPrompt(request, behavior)

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that creates detailed plans for breaking bad habits.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: {
        type: 'json_object',
      },
    });

    const errorMessages = ErrorHandler.checkErrors(response);

    if (errorMessages.length > 0) {
     return; 
    }

    // Extract the response
    const planString = response.choices[0].message.content;
  
    
    // Parse the cleaned string as JSON
    const parsedPlan = JSON.parse(planString);

    // Use the parsed JSON object
    console.log("PLAN");
    console.log(parsedPlan);

    return parsedPlan;

  } catch (error) {
    console.error('Error generating plan:', error);
    throw error;
  }
}

// Function to generate a refined plan based on user reflections
async function improvePlan(reflections) {
  const prompt = PromptGenerator.improvePlanPrompt(reflections)

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a coach helping a user to break a bad habit through daily plans and reflections.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: {
      type: 'json_object',
    },
  });

  const errorMessages = ErrorHandler.checkErrors(response);

  if (errorMessages.length > 0) {
   return; 
  }

  // Extract the response
  const planString = response.choices[0].message.content;

  // Parse the cleaned string as JSON
  const parsedPlan = JSON.parse(planString);

  // Use the parsed JSON object
  console.log(parsedPlan);

  return parsedPlan;
}

// Generate AI coaching feedback based on user's reflections and mood data
async function generateCoachingFeedback(reflections, plan, moodEntries) {
  try {
    const prompt = PromptGenerator.generateCoachingPrompt(reflections, plan, moodEntries);

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an empathetic wellness coach helping users break bad habits. Provide personalized, actionable feedback based on their progress data. Be encouraging but honest.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: {
        type: 'json_object',
      },
    });

    const errorMessages = ErrorHandler.checkErrors(response);
    if (errorMessages.length > 0) return null;

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error generating coaching feedback:', error);
    throw error;
  }
}

// Generate weekly check-in with adaptive plan suggestions
async function generateWeeklyCheckIn(plan, trackingEntries) {
  try {
    const prompt = PromptGenerator.generateWeeklyCheckInPrompt(plan, trackingEntries);

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a wellness coach providing weekly check-ins. Analyze progress, celebrate wins, identify areas for improvement, and suggest plan adjustments.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: {
        type: 'json_object',
      },
    });

    const errorMessages = ErrorHandler.checkErrors(response);
    if (errorMessages.length > 0) return null;

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error generating weekly check-in:', error);
    throw error;
  }
}

module.exports = {
  generatePlan,
  improvePlan,
  generateCoachingFeedback,
  generateWeeklyCheckIn
};