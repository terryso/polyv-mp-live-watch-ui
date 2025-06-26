/**
 * @file 互动功能相关全局事件
 */
export const interactionEvents = {
  OpenCheckIn: 'OpenCheckIn',
  /**
   * 打开签到弹窗
   * @param {boolean} visible 显示状态
   */
  OpenCheckInPopper: 'OpenCheckInPopper',
  /**
   * 关闭签到弹窗
   * @param {boolean} visible 显示状态
   */
  CloseCheckInPopper: 'CloseCheckInPopper',
  /**
   * 点击签到
   */
  CheckIn: 'CheckIn',
  /**
   * 签到成功
   */
  CheckInSuccess: 'CheckInSuccess',
  /**
   * 展示签到记录
   */
  ShowCheckInList: 'ShowCheckInList',
  /**
   * 打开竖屏的商品库列表弹窗
   * @param {boolean} visible 显示状态
   */
  OpenPortraitProductList: 'OpenPortraitProductList',
  /**
   * 打开商品库的职位详情
   * @param {object} jobDetail 职位详情
   */
  OpenProductJobDetail: 'OpenProductJobDetail',
  /**
   * 打开大卡片弹窗
   */
  OpenProductBigCardDialog: 'OpenProductBigCardDialog',
  /**
   * 关闭福利抽奖窗口
   */
  CloseWelfareAllDialog: 'CloseWelfareAllDialog',
  /**
   * 打开福利抽奖任务窗口
   */
  OpenWelfareLotteryTaskDialog: 'OpenWelfareLotteryTaskDialog',
  /**
   * 关闭福利抽奖任务窗口
   */
  CloseWelfareLotteryTaskDialog: 'CloseWelfareLotteryTaskDialog',
  /**
   * 打开福利抽奖结果窗口
   */
  OpenWelfareLotteryResultDialog: 'OpenWelfareLotteryResultDialog',
  /**
   * 关闭福利抽奖结果窗口
   */
  CloseWelfareLotteryResultDialog: 'CloseWelfareLotteryResultDialog',
  /**
   * 打开福利抽奖中奖列表窗口
   */
  OpenWelfareLotteryWinnersDialog: 'OpenWelfareLotteryWinnersDialog',
  /**
   * 关闭福利抽奖中奖列表窗口
   */
  CloseWelfareLotteryWinnersDialog: 'CloseWelfareLotteryWinnersDialog',
  /**
   * 打开福利抽奖中奖记录窗口
   */
  OpenWelfareLotteryRecordDialog: 'OpenWelfareLotteryRecordDialog',
  /**
   * 关闭福利抽奖中奖记录窗口
   */
  CloseWelfareLotteryRecordDialog: 'CloseWelfareLotteryRecordDialog',
  /**
   * 打开福利抽奖领取窗口
   */
  OpenWelfareLotteryReceiveDialog: 'OpenWelfareLotteryReceiveDialog',
  /**
   * 关闭福利抽奖领取窗口
   */
  CloseWelfareLotteryReceiveDialog: 'CloseWelfareLotteryReceiveDialog',
};
