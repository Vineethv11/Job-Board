let refreshTokens = [];

module.exports = {
  getAll: () => refreshTokens,
  add: (token) => refreshTokens.push(token),
  remove: (token) => refreshTokens = refreshTokens.filter(t => t !== token),
  exists: (token) => refreshTokens.includes(token)
};
