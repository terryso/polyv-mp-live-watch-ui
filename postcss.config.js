/* eslint-env node */
const { rpxRatio, designWidth } = require('./build/build-config');

module.exports = {
  plugins: [
    require('postcss-pxtransform')({
      platform: 'weapp',
      designWidth: designWidth,
      deviceRatio: {
        [designWidth]: rpxRatio,
      },
    }),
  ],
};
