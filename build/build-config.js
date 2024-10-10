const { formatDate } = require('@polyv/utils/cjs/date');
const { getLocalIP } = require('@polyv/miniprogram-cli/dist/utils/service');
const pkgJson = require('../package.json');

const port = (exports.port = 8099);

/** 本地服务 */
const publicPathLocal = `http://${getLocalIP()}:${port}`;

/** 线上服务 */
let publicPathProd = '';


const publicPath = process.env.NODE_ENV === 'production' ? publicPathProd : publicPathLocal;

/** 设计稿的尺寸宽度 */
const designWidth = (exports.designWidth = 375);

/** rpx 的基准宽度 */
const rpxReferenceWidth = (exports.rpxReferenceWidth = 750);

/** rpx 比例 */
const rpxRatio = (exports.rpxRatio = rpxReferenceWidth / designWidth);

/** 全局注入常量 */
exports.globalDefine = {
  WEAPP_BUILD_TIME: formatDate(new Date(), 'YYYY-MM-DD hh:mm:ss'),
  DESIGN_WIDTH: designWidth,
  RPX_REFERENCE_WIDTH: rpxReferenceWidth,
  RPX_RATIO: rpxRatio,
  PUBLIC_PATH: publicPath,
};
