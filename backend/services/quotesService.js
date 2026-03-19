// services/quotesService.js
const quotes = [
  "The only way to do great work is to love what you do. - Steve Jobs",
  "Innovation distinguishes between a leader and a follower. - Steve Jobs",
  "Life is what happens when you're busy making other plans. - John Lennon",
  "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt"
];

const getRandom = () => {
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  return {
    quote: randomQuote,
    author: randomQuote.split(" - ")[1] || "Unknown"
  };
};

const getAll = () => {
  return {
    quotes: quotes.map((q) => ({
      text: q.split(" - ")[0],
      author: q.split(" - ")[1] || "Unknown"
    }))
  };
};

module.exports = {
  random: getRandom,
  all: getAll
};
