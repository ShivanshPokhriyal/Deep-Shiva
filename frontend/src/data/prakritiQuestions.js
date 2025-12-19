// Comprehensive Prakriti Test Questions
// Based on standardized Ayurvedic assessment tools and research

export const comprehensivePrakritiQuestions = [
  // Physical Characteristics (8 questions)
  {
    id: 1,
    category: 'Physical',
    question: "How would you describe your body frame?",
    options: [
      { text: "Thin, lean, difficulty gaining weight", dosha: "vata", weight: 2 },
      { text: "Medium, athletic, well-proportioned", dosha: "pitta", weight: 2 },
      { text: "Large, solid, easy to gain weight", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 2,
    category: 'Physical',
    question: "What is your skin texture like?",
    options: [
      { text: "Dry, rough, thin, tends to crack", dosha: "vata", weight: 2 },
      { text: "Smooth, warm, prone to rashes/acne", dosha: "pitta", weight: 2 },
      { text: "Thick, oily, soft, cool to touch", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 3,
    category: 'Physical',
    question: "How is your hair?",
    options: [
      { text: "Thin, dry, brittle, tends to break", dosha: "vata", weight: 1 },
      { text: "Fine, soft, early graying or balding", dosha: "pitta", weight: 1 },
      { text: "Thick, oily, lustrous, strong", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 4,
    category: 'Physical',
    question: "What are your eyes like?",
    options: [
      { text: "Small, dry, active, darting", dosha: "vata", weight: 1 },
      { text: "Medium, sharp, penetrating, sensitive to light", dosha: "pitta", weight: 1 },
      { text: "Large, attractive, calm, moist", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 5,
    category: 'Physical',
    question: "How are your joints?",
    options: [
      { text: "Thin, prominent, crack easily", dosha: "vata", weight: 1 },
      { text: "Moderate, flexible", dosha: "pitta", weight: 1 },
      { text: "Large, well-formed, stable", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 6,
    category: 'Physical',
    question: "What is your body temperature like?",
    options: [
      { text: "Cold hands and feet, prefer warmth", dosha: "vata", weight: 1 },
      { text: "Warm body, prefer coolness", dosha: "pitta", weight: 1 },
      { text: "Stable temperature, moderate", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 7,
    category: 'Physical',
    question: "How is your physical activity level?",
    options: [
      { text: "Very active, restless, fidgety", dosha: "vata", weight: 1 },
      { text: "Moderate, goal-oriented activity", dosha: "pitta", weight: 1 },
      { text: "Steady, slower, methodical", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 8,
    category: 'Physical',
    question: "What is your voice like?",
    options: [
      { text: "Thin, high-pitched, talkative", dosha: "vata", weight: 1 },
      { text: "Sharp, clear, precise", dosha: "pitta", weight: 1 },
      { text: "Deep, pleasant, slow", dosha: "kapha", weight: 1 }
    ]
  },

  // Physiological Traits (8 questions)
  {
    id: 9,
    category: 'Physiological',
    question: "How is your appetite?",
    options: [
      { text: "Irregular, varies day to day, sometimes forget to eat", dosha: "vata", weight: 2 },
      { text: "Strong, sharp, get very hungry if meal is delayed", dosha: "pitta", weight: 2 },
      { text: "Steady, can skip meals easily, slow to feel hungry", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 10,
    category: 'Physiological',
    question: "How is your digestion?",
    options: [
      { text: "Irregular, prone to gas and bloating", dosha: "vata", weight: 2 },
      { text: "Strong, quick, may have loose stools if imbalanced", dosha: "pitta", weight: 2 },
      { text: "Slow, steady, heavy feeling after meals", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 11,
    category: 'Physiological',
    question: "How is your sleep?",
    options: [
      { text: "Light, interrupted, difficulty falling asleep", dosha: "vata", weight: 2 },
      { text: "Moderate, may wake up if too hot", dosha: "pitta", weight: 2 },
      { text: "Deep, heavy, long, hard to wake up", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 12,
    category: 'Physiological',
    question: "What is your energy level throughout the day?",
    options: [
      { text: "Variable, bursts of energy followed by fatigue", dosha: "vata", weight: 2 },
      { text: "Steady, high energy, intense", dosha: "pitta", weight: 2 },
      { text: "Stable, slow to start but steady", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 13,
    category: 'Physiological',
    question: "How is your elimination (bowel movements)?",
    options: [
      { text: "Irregular, tendency toward constipation", dosha: "vata", weight: 1 },
      { text: "Regular, may be loose if imbalanced", dosha: "pitta", weight: 1 },
      { text: "Regular, well-formed, slow", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 14,
    category: 'Physiological',
    question: "How do you handle weather changes?",
    options: [
      { text: "Sensitive to cold, prefer warm weather", dosha: "vata", weight: 1 },
      { text: "Sensitive to heat, prefer cool weather", dosha: "pitta", weight: 1 },
      { text: "Sensitive to dampness, prefer dry weather", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 15,
    category: 'Physiological',
    question: "How is your thirst?",
    options: [
      { text: "Variable, sometimes forget to drink", dosha: "vata", weight: 1 },
      { text: "Strong, frequent thirst", dosha: "pitta", weight: 1 },
      { text: "Moderate, steady", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 16,
    category: 'Physiological',
    question: "How is your sweating?",
    options: [
      { text: "Minimal, dry", dosha: "vata", weight: 1 },
      { text: "Profuse, strong odor", dosha: "pitta", weight: 1 },
      { text: "Moderate, pleasant", dosha: "kapha", weight: 1 }
    ]
  },

  // Psychological Traits (8 questions)
  {
    id: 17,
    category: 'Psychological',
    question: "How do you handle stress?",
    options: [
      { text: "I get anxious, worried, and overwhelmed", dosha: "vata", weight: 2 },
      { text: "I become irritable, angry, and critical", dosha: "pitta", weight: 2 },
      { text: "I withdraw, feel lethargic, and avoid action", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 18,
    category: 'Psychological',
    question: "What is your memory like?",
    options: [
      { text: "Quick to learn, quick to forget", dosha: "vata", weight: 1 },
      { text: "Sharp, precise, good long-term memory", dosha: "pitta", weight: 1 },
      { text: "Slow to learn, but excellent retention", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 19,
    category: 'Psychological',
    question: "How do you make decisions?",
    options: [
      { text: "Quick, impulsive, changeable", dosha: "vata", weight: 1 },
      { text: "Decisive, logical, firm", dosha: "pitta", weight: 1 },
      { text: "Slow, deliberate, stable", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 20,
    category: 'Psychological',
    question: "What is your temperament?",
    options: [
      { text: "Enthusiastic, creative, changeable", dosha: "vata", weight: 2 },
      { text: "Intense, focused, goal-oriented", dosha: "pitta", weight: 2 },
      { text: "Calm, steady, nurturing", dosha: "kapha", weight: 2 }
    ]
  },
  {
    id: 21,
    category: 'Psychological',
    question: "How is your speech pattern?",
    options: [
      { text: "Fast, talkative, may ramble", dosha: "vata", weight: 1 },
      { text: "Sharp, clear, articulate", dosha: "pitta", weight: 1 },
      { text: "Slow, thoughtful, measured", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 22,
    category: 'Psychological',
    question: "What is your emotional nature?",
    options: [
      { text: "Anxious, fearful, excitable", dosha: "vata", weight: 1 },
      { text: "Angry, jealous, passionate", dosha: "pitta", weight: 1 },
      { text: "Calm, attached, sentimental", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 23,
    category: 'Psychological',
    question: "How do you approach new tasks?",
    options: [
      { text: "Enthusiastic start, may not finish", dosha: "vata", weight: 1 },
      { text: "Focused, determined to complete", dosha: "pitta", weight: 1 },
      { text: "Steady, methodical, persistent", dosha: "kapha", weight: 1 }
    ]
  },
  {
    id: 24,
    category: 'Psychological',
    question: "What is your social interaction style?",
    options: [
      { text: "Variable, many acquaintances, few deep friends", dosha: "vata", weight: 1 },
      { text: "Selective, intense relationships, leadership role", dosha: "pitta", weight: 1 },
      { text: "Stable, loyal, many long-term friendships", dosha: "kapha", weight: 1 }
    ]
  }
];

// Dosha descriptions and recommendations
export const doshaInfo = {
  vata: {
    name: "Vata",
    description: "Vata is characterized by the elements of air and space. People with Vata constitution are creative, energetic, and flexible. They tend to be thin, have dry skin, and are sensitive to cold.",
    characteristics: [
      "Creative and artistic",
      "Quick to learn and quick to forget",
      "Enthusiastic and energetic",
      "Variable appetite and digestion",
      "Light sleeper",
      "Tendency toward anxiety and worry"
    ],
    recommendations: {
      diet: "Warm, moist, nourishing foods. Favor sweet, sour, and salty tastes. Avoid cold, dry, and raw foods.",
      lifestyle: "Maintain regular routine, get adequate sleep, practice grounding activities like yoga and meditation.",
      exercise: "Gentle yoga, walking, tai chi. Avoid excessive or erratic exercise.",
      herbs: "Ashwagandha, Shatavari, Triphala"
    }
  },
  pitta: {
    name: "Pitta",
    description: "Pitta is characterized by the elements of fire and water. People with Pitta constitution are intelligent, focused, and goal-oriented. They tend to have medium build, warm body, and are sensitive to heat.",
    characteristics: [
      "Intelligent and sharp",
      "Strong appetite and digestion",
      "Goal-oriented and competitive",
      "Moderate sleep",
      "Tendency toward anger and irritability",
      "Leadership qualities"
    ],
    recommendations: {
      diet: "Cooling foods, favor sweet, bitter, and astringent tastes. Avoid spicy, sour, and salty foods.",
      lifestyle: "Manage stress, avoid excessive heat, practice cooling activities, maintain work-life balance.",
      exercise: "Moderate exercise, swimming, early morning or evening activities. Avoid intense midday exercise.",
      herbs: "Brahmi, Amla, Neem"
    }
  },
  kapha: {
    name: "Kapha",
    description: "Kapha is characterized by the elements of earth and water. People with Kapha constitution are calm, steady, and nurturing. They tend to have larger build, stable energy, and are sensitive to dampness.",
    characteristics: [
      "Calm and steady",
      "Strong and stable",
      "Slow to learn but excellent memory",
      "Steady appetite",
      "Deep sleeper",
      "Tendency toward attachment and lethargy"
    ],
    recommendations: {
      diet: "Light, warm, stimulating foods. Favor pungent, bitter, and astringent tastes. Avoid heavy, oily, and sweet foods.",
      lifestyle: "Regular exercise, variety in routine, stimulation and activity, avoid excessive sleep.",
      exercise: "Vigorous exercise, running, dancing, active sports. Avoid sedentary lifestyle.",
      herbs: "Ginger, Turmeric, Trikatu"
    }
  }
};



