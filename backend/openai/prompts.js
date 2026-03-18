function generatePlanPrompt(request, behavior) {
    // Prepare the request for OpenAI GPT-4
    const prompt = `
    The user wants to break a bad habit. They provided the following context:
    Request: ${request}
    Behavior questions and chosen answers: ${JSON.stringify(behavior)}
    Based on this, analyze the user's personality and skill set. Generate three tailored plans (Easy, Medium, Hard) for the user to choose from.

    IMPORTANT: For each week's resources, include specific, real product/service recommendations with affiliate-friendly descriptions. Include:
    - Specific app names (e.g., "Headspace - Meditation App", "MyFitnessPal")
    - Book titles with authors (e.g., "'Atomic Habits' by James Clear")
    - Online course platforms (e.g., "Coursera Wellness Course", "Udemy Mindfulness")
    - Specific products that could help (e.g., "Fitbit Fitness Tracker", "Calm Premium")

    Each resource should include a "type" field (app, book, course, product, website) and an "affiliateTag" field set to "habitbuster-20".

    Please return the plans in the following JSON format that includes an id, title, description, and plan details. The description should be a brief summary of the goal for each plan. Each plan should have goals, duration, weekly focus, topics, resources, and projects.

    Expected JSON format:
    {
      "plans": [
        {
          "id": 1,
          "title": "Easy",
          "description": "A gradual and simple approach to break the habit over a longer period.",
          "planDetails": {
            "goal": "Quit smoking with gradual reduction over 8 weeks",
            "duration": "8 weeks",
            "weeks": [
              {
                "week": 1,
                "focus": "Understand Triggers and Set Goals",
                "topics": ["Identifying triggers", "Setting a quit date"],
                "resources": [
                  {
                    "name": "Headspace - Meditation App",
                    "type": "app",
                    "description": "Guided meditations for stress and habit change",
                    "affiliateTag": "habitbuster-20"
                  },
                  {
                    "name": "'Atomic Habits' by James Clear",
                    "type": "book",
                    "description": "Science-backed strategies for habit formation",
                    "affiliateTag": "habitbuster-20"
                  }
                ],
                "projects": ["Keep a smoking diary"]
              }
            ]
          }
        }
      ]
    }
    `;

    return prompt
}

function improvePlanPrompt(reflections) {
    const prompt = `
    The user has been working on breaking a bad habit. Here are their daily reflections:
    ${reflections.map((r, idx) => `Day ${idx + 1}: ${r}`).join('\n')}

    Based on these reflections, suggest how their plan can be improved. Provide more personalized and adaptive suggestions based on their self-reflections.

    Please return the plans in JSON format 
  `;

  return prompt;
}

function generateCoachingPrompt(reflections, plan, moodEntries) {
    const prompt = `
    You are a personal wellness coach. Analyze the user's progress and provide personalized coaching feedback.

    User's Plan: ${plan ? JSON.stringify(plan) : "No plan selected yet"}

    Recent Reflections:
    ${reflections.map((r) => `- ${r.date}: [Mood: ${r.mood}] ${r.reflection}`).join("\n")}

    Mood Tracking Data:
    ${moodEntries.map((m) => `- ${m.date}: Mood=${m.mood}, Challenge Completed=${m.challengeCompleted}`).join("\n")}

    Based on this data, provide coaching feedback in the following JSON format:
    {
      "overallProgress": "A brief assessment of their overall progress",
      "strengths": ["List of things they're doing well"],
      "areasForImprovement": ["Specific areas to work on"],
      "recommendations": [
        {
          "title": "Recommendation title",
          "description": "Detailed actionable recommendation",
          "priority": "high/medium/low"
        }
      ],
      "motivationalMessage": "A personalized motivational message",
      "moodTrend": "Analysis of their mood patterns",
      "suggestedAdjustments": ["Any suggested plan adjustments based on their progress"]
    }
    `;

    return prompt;
}

function generateWeeklyCheckInPrompt(plan, trackingEntries) {
    const prompt = `
    Generate a weekly check-in report for a user working on breaking a bad habit.

    Their Plan: ${JSON.stringify(plan)}

    This Week's Tracking Data:
    ${trackingEntries.map((e) => `- ${e.date}: Mood=${e.mood}, Completed=${e.challengeCompleted}`).join("\n")}

    Provide a weekly check-in in the following JSON format:
    {
      "weekSummary": "Brief summary of the week",
      "completionRate": 75,
      "moodAverage": "good",
      "wins": ["Things that went well this week"],
      "challenges": ["Difficulties encountered"],
      "nextWeekFocus": "What to focus on next week",
      "adjustedTasks": [
        {
          "task": "Specific task for next week",
          "reason": "Why this was suggested"
        }
      ],
      "encouragement": "Personalized encouraging message"
    }
    `;

    return prompt;
}

module.exports = {
    generatePlanPrompt,
    improvePlanPrompt,
    generateCoachingPrompt,
    generateWeeklyCheckInPrompt,
};
