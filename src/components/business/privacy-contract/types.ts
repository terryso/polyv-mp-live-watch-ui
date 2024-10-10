export interface CheckPrivacyContractOptions {
  success?: () => void;
  fail?: () => void;
}

export interface PrivacyContractInstance {
  /** 检查隐私协议 */
  checkPrivacyContract(options?: CheckPrivacyContractOptions): void;
}
