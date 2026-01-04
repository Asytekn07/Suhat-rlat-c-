export const MOTIVATION_MESSAGES = [
    "Harikasın! 🌟",
    "Cildin parlayacak! ✨",
    "Su hayattır! 💧",
    "Devam et, süpersin! 💪",
    "Vücudun sana teşekkür ediyor! 🙏",
    "Enerjin tavan yapacak! 🚀",
    "Bir bardak daha? Neden olmasın! 🥤",
    "Sağlık için iç! ❤️",
    "Hedefe adım adım! 🎯",
    "Su içmek seni güzelleştirir! 🌺"
];

export const getRandomMessage = () => {
    return MOTIVATION_MESSAGES[Math.floor(Math.random() * MOTIVATION_MESSAGES.length)];
};
