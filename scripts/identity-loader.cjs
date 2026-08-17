module.exports = function identityLoader(source, sourceMap) {
  this.callback(null, source, sourceMap);
};
