// Comprehensive Emergency Guides Data
// Note: Icons are imported in App.js where they're used

export const emergencyCategories = [
  { id: 'cardiac', name: 'Cardiac Emergencies', iconName: 'Heart', color: 'red' },
  { id: 'respiratory', name: 'Breathing Problems', iconName: 'Wind', color: 'blue' },
  { id: 'trauma', name: 'Injuries & Trauma', iconName: 'Bone', color: 'orange' },
  { id: 'medical', name: 'Medical Conditions', iconName: 'Activity', color: 'green' },
  { id: 'first-aid', name: 'First Aid', iconName: 'Shield', color: 'purple' },
  { id: 'environmental', name: 'Environmental', iconName: 'Thermometer', color: 'yellow' }
];

export const emergencyGuides = {
  // Cardiac Emergencies
  'heart-attack': {
    id: 'heart-attack',
    title: 'Heart Attack',
    category: 'cardiac',
    severity: 'critical',
    symptoms: [
      'Chest pain or discomfort (pressure, squeezing, fullness)',
      'Pain in arms, neck, jaw, back, or stomach',
      'Shortness of breath',
      'Nausea, vomiting, or dizziness',
      'Cold sweat',
      'Fatigue or lightheadedness'
    ],
    steps: [
      { step: 1, action: 'Call 108 immediately', important: true },
      { step: 2, action: 'Have the person sit down and stay calm', important: false },
      { step: 3, action: 'If the person is conscious and not allergic, give them an aspirin (325mg) to chew', important: false },
      { step: 4, action: 'Loosen tight clothing', important: false },
      { step: 5, action: 'Monitor breathing and be ready to perform CPR if needed', important: true },
      { step: 6, action: 'Stay with the person until medical help arrives', important: true }
    ],
    donts: [
      'Do not leave the person alone',
      'Do not give anything to eat or drink unless it\'s prescribed medication',
      'Do not wait to see if symptoms go away',
      'Do not drive to the hospital yourself - call an ambulance'
    ],
    whenToCall: 'Immediately if experiencing chest pain or any symptoms'
  },

  'cardiac-arrest': {
    id: 'cardiac-arrest',
    title: 'Cardiac Arrest (CPR)',
    category: 'cardiac',
    severity: 'critical',
    symptoms: [
      'Sudden collapse',
      'No breathing or only gasping',
      'No pulse',
      'Unconsciousness'
    ],
    steps: [
      { step: 1, action: 'Call 108 immediately and shout for help', important: true },
      { step: 2, action: 'Check if the person is responsive - tap shoulders and shout', important: true },
      { step: 3, action: 'If unresponsive, start CPR: Place hands on center of chest', important: true },
      { step: 4, action: 'Push hard and fast (100-120 compressions per minute)', important: true },
      { step: 5, action: 'Push down 2 inches, allow chest to recoil completely', important: true },
      { step: 6, action: 'Continue until help arrives or person shows signs of life', important: true }
    ],
    cprDetails: {
      compressions: '30 compressions',
      breaths: '2 rescue breaths (if trained)',
      depth: '2 inches (5 cm)',
      rate: '100-120 per minute',
      cycle: 'Continue cycles of 30:2'
    },
    whenToCall: 'Immediately - every second counts'
  },

  // Respiratory Emergencies
  'choking': {
    id: 'choking',
    title: 'Choking',
    category: 'respiratory',
    severity: 'critical',
    symptoms: [
      'Unable to speak or breathe',
      'Clutching throat (universal sign)',
      'Coughing or gagging',
      'Bluish skin color',
      'Loss of consciousness'
    ],
    steps: [
      { step: 1, action: 'Ask "Are you choking?" - if they can speak, encourage coughing', important: true },
      { step: 2, action: 'If unable to speak, perform Heimlich maneuver', important: true },
      { step: 3, action: 'Stand behind person, place hands above navel', important: true },
      { step: 4, action: 'Make fist with one hand, grasp with other', important: false },
      { step: 5, action: 'Thrust inward and upward forcefully', important: true },
      { step: 6, action: 'Repeat until object is expelled or person becomes unconscious', important: true },
      { step: 7, action: 'If unconscious, start CPR', important: true }
    ],
    whenToCall: 'Call 108 if person becomes unconscious or if object is not expelled'
  },

  'asthma-attack': {
    id: 'asthma-attack',
    title: 'Asthma Attack',
    category: 'respiratory',
    severity: 'moderate',
    symptoms: [
      'Severe shortness of breath',
      'Wheezing or whistling sound',
      'Chest tightness',
      'Rapid breathing',
      'Difficulty speaking',
      'Blue lips or fingernails'
    ],
    steps: [
      { step: 1, action: 'Help person sit upright and stay calm', important: true },
      { step: 2, action: 'Use their inhaler if available (1-2 puffs every 2 minutes, up to 10 puffs)', important: true },
      { step: 3, action: 'Loosen tight clothing', important: false },
      { step: 4, action: 'If no improvement after 10 minutes, call 108', important: true },
      { step: 5, action: 'Continue using inhaler while waiting for help', important: false }
    ],
    whenToCall: 'Call 108 if symptoms worsen, no inhaler available, or person becomes unconscious'
  },

  // Stroke
  'stroke': {
    id: 'stroke',
    title: 'Stroke',
    category: 'medical',
    severity: 'critical',
    symptoms: [
      'Face drooping on one side',
      'Arm weakness or numbness',
      'Speech difficulty or slurred speech',
      'Sudden confusion',
      'Vision problems',
      'Severe headache',
      'Loss of balance or coordination'
    ],
    steps: [
      { step: 1, action: 'Call 108 immediately - Time is critical!', important: true },
      { step: 2, action: 'Remember FAST: Face, Arms, Speech, Time', important: true },
      { step: 3, action: 'Note the time when symptoms started', important: true },
      { step: 4, action: 'Keep person calm and comfortable', important: false },
      { step: 5, action: 'Do not give food, drink, or medication', important: true },
      { step: 6, action: 'If person becomes unconscious, place in recovery position', important: true }
    ],
    fastCheck: {
      face: 'Ask person to smile - does one side droop?',
      arms: 'Ask person to raise both arms - does one drift down?',
      speech: 'Ask person to repeat a simple phrase - is speech slurred?',
      time: 'If any sign is present, call 108 immediately'
    },
    whenToCall: 'Immediately - every minute counts for treatment'
  },

  // Trauma & Injuries
  'severe-bleeding': {
    id: 'severe-bleeding',
    title: 'Severe Bleeding',
    category: 'trauma',
    severity: 'critical',
    symptoms: [
      'Blood spurting or flowing continuously',
      'Large amount of blood loss',
      'Pale, cold, or clammy skin',
      'Rapid, weak pulse',
      'Dizziness or fainting'
    ],
    steps: [
      { step: 1, action: 'Call 108 immediately', important: true },
      { step: 2, action: 'Apply direct pressure with clean cloth or bandage', important: true },
      { step: 3, action: 'Elevate the injured area above heart level if possible', important: false },
      { step: 4, action: 'Do not remove objects embedded in wound', important: true },
      { step: 5, action: 'Continue applying pressure until help arrives', important: true },
      { step: 6, action: 'If bleeding soaks through, add more layers - do not remove first layer', important: true }
    ],
    whenToCall: 'Immediately for severe bleeding or if person shows signs of shock'
  },

  'fracture': {
    id: 'fracture',
    title: 'Broken Bone (Fracture)',
    category: 'trauma',
    severity: 'moderate',
    symptoms: [
      'Severe pain at injury site',
      'Visible deformity or abnormal angle',
      'Swelling and bruising',
      'Inability to move or bear weight',
      'Bone protruding through skin (open fracture)'
    ],
    steps: [
      { step: 1, action: 'Call 108 if severe or if bone is visible', important: true },
      { step: 2, action: 'Keep person still and calm', important: true },
      { step: 3, action: 'Do not try to straighten or realign the bone', important: true },
      { step: 4, action: 'Immobilize the area with splint or padding', important: false },
      { step: 5, action: 'Apply ice pack wrapped in cloth to reduce swelling', important: false },
      { step: 6, action: 'Elevate the injured area if possible', important: false }
    ],
    whenToCall: 'Call 108 for open fractures, severe pain, or if injury involves head/neck/back'
  },

  'burn': {
    id: 'burn',
    title: 'Burns',
    category: 'trauma',
    severity: 'moderate',
    symptoms: [
      'Red, blistered, or charred skin',
      'Severe pain',
      'Swelling',
      'Shock symptoms (for severe burns)'
    ],
    steps: [
      { step: 1, action: 'Remove person from source of burn', important: true },
      { step: 2, action: 'For minor burns: Cool with running water for 10-20 minutes', important: true },
      { step: 3, action: 'Do not use ice - it can cause further damage', important: true },
      { step: 4, action: 'Cover with clean, non-stick bandage', important: false },
      { step: 5, action: 'Do not break blisters or apply creams', important: true },
      { step: 6, action: 'Call 108 for severe burns, electrical burns, or chemical burns', important: true }
    ],
    severityLevels: {
      first: 'Red, painful - treat with cool water',
      second: 'Blisters, severe pain - may need medical attention',
      third: 'Charred, white, or leathery - call 108 immediately'
    },
    whenToCall: 'Call 108 for burns larger than palm, on face/hands/feet, or third-degree burns'
  },

  // First Aid
  'cuts-scrapes': {
    id: 'cuts-scrapes',
    title: 'Cuts & Scrapes',
    category: 'first-aid',
    severity: 'minor',
    steps: [
      { step: 1, action: 'Wash hands before treating', important: true },
      { step: 2, action: 'Apply gentle pressure with clean cloth to stop bleeding', important: false },
      { step: 3, action: 'Clean wound with running water', important: true },
      { step: 4, action: 'Apply antibiotic ointment if available', important: false },
      { step: 5, action: 'Cover with sterile bandage', important: false },
      { step: 6, action: 'Change bandage daily and watch for signs of infection', important: false }
    ],
    whenToCall: 'Call 108 if bleeding doesn\'t stop, wound is deep, or shows signs of infection'
  },

  'nosebleed': {
    id: 'nosebleed',
    title: 'Nosebleed',
    category: 'first-aid',
    severity: 'minor',
    steps: [
      { step: 1, action: 'Sit upright and lean slightly forward', important: true },
      { step: 2, action: 'Pinch soft part of nose for 10-15 minutes', important: true },
      { step: 3, action: 'Breathe through mouth', important: false },
      { step: 4, action: 'Apply ice pack to bridge of nose', important: false },
      { step: 5, action: 'Do not tilt head back - this can cause blood to go down throat', important: true }
    ],
    whenToCall: 'Call 108 if bleeding lasts more than 20 minutes or is very heavy'
  },

  // Environmental
  'heat-stroke': {
    id: 'heat-stroke',
    title: 'Heat Stroke',
    category: 'environmental',
    severity: 'critical',
    symptoms: [
      'High body temperature (104°F/40°C or higher)',
      'Hot, dry skin or profuse sweating',
      'Rapid pulse',
      'Confusion or loss of consciousness',
      'Nausea and vomiting'
    ],
    steps: [
      { step: 1, action: 'Call 108 immediately - this is a medical emergency', important: true },
      { step: 2, action: 'Move person to cool, shaded area', important: true },
      { step: 3, action: 'Remove excess clothing', important: false },
      { step: 4, action: 'Cool person with wet cloth, fan, or cool water', important: true },
      { step: 5, action: 'Do not give fluids if person is unconscious', important: true },
      { step: 6, action: 'Monitor breathing and be ready for CPR', important: true }
    ],
    whenToCall: 'Immediately - heat stroke can be fatal'
  },

  'poisoning': {
    id: 'poisoning',
    title: 'Poisoning',
    category: 'medical',
    severity: 'critical',
    symptoms: [
      'Nausea and vomiting',
      'Difficulty breathing',
      'Drowsiness or confusion',
      'Burns around mouth',
      'Seizures',
      'Unconsciousness'
    ],
    steps: [
      { step: 1, action: 'Call 108 or Poison Control immediately', important: true },
      { step: 2, action: 'Do not induce vomiting unless instructed', important: true },
      { step: 3, action: 'If person is conscious, give water to drink', important: false },
      { step: 4, action: 'Save container or substance for identification', important: true },
      { step: 5, action: 'If person is unconscious, place in recovery position', important: true },
      { step: 6, action: 'Be ready to perform CPR if needed', important: true }
    ],
    poisonControl: 'India: 1800-116-117 (Toll-free)',
    whenToCall: 'Immediately - do not wait for symptoms'
  },

  'seizure': {
    id: 'seizure',
    title: 'Seizure',
    category: 'medical',
    severity: 'moderate',
    symptoms: [
      'Uncontrollable shaking',
      'Loss of consciousness',
      'Stiffening of body',
      'Frothing at mouth',
      'Loss of bladder/bowel control'
    ],
    steps: [
      { step: 1, action: 'Call 108 if seizure lasts more than 5 minutes', important: true },
      { step: 2, action: 'Clear area of dangerous objects', important: true },
      { step: 3, action: 'Do not restrain the person', important: true },
      { step: 4, action: 'Do not put anything in mouth', important: true },
      { step: 5, action: 'Place soft padding under head', important: false },
      { step: 6, action: 'Turn person on side after seizure stops', important: true },
      { step: 7, action: 'Stay with person until fully conscious', important: true }
    ],
    whenToCall: 'Call 108 if seizure lasts more than 5 minutes, person is injured, or has difficulty breathing'
  }
};

// Quick reference for common emergencies
export const quickReference = {
  '108': { name: 'Emergency Ambulance', number: '108', description: 'Medical emergency, ambulance service' },
  '102': { name: 'Ambulance', number: '102', description: 'Alternative ambulance number' },
  'poison': { name: 'Poison Control', number: '1800-116-117', description: '24/7 poison information and treatment advice' },
  'police': { name: 'Police', number: '100', description: 'Police emergency' },
  'fire': { name: 'Fire Department', number: '101', description: 'Fire emergency' }
};

