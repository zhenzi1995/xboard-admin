import { useSyncExternalStore } from 'react'

export const localeOptions = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'en-US', label: 'English' },
  { value: 'ja-JP', label: '日本語' },
  { value: 'de-DE', label: 'Deutsch' },
  { value: 'ko-KR', label: '한국어' },
] as const

export type AppLocale = (typeof localeOptions)[number]['value']

const DEFAULT_LOCALE: AppLocale = 'zh-CN'
const listeners = new Set<() => void>()

export function getLocale(): AppLocale {
  return DEFAULT_LOCALE
}

export function setLocale(_locale: AppLocale) {
  document.documentElement.lang = DEFAULT_LOCALE
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLocale() {
  return useSyncExternalStore(subscribe, getLocale, () => DEFAULT_LOCALE)
}

const zhCN = {
  'nav.dashboard': '我的主页',
  'nav.plans': '购买套餐',
  'nav.knowledge': '使用教程',
  'nav.tickets': '服务工单',
  'nav.traffic': '流量记录',
  'nav.nodes': '节点状态',
  'nav.orders': '我的订单',
  'nav.invite': '我的邀请',
  'nav.all': '全部菜单',
  'header.cdkey': 'CDKEY 兑换',
  'header.language': '语言',
  'header.settings': '账号设置',
  'header.logout': '退出登录',
  'dashboard.pending': '你有一笔待支付订单',
  'dashboard.orderNo': '订单号：',
  'dashboard.plan': '套餐：',
  'dashboard.amount': '订单金额：',
  'dashboard.payNow': '立即支付',
  'dashboard.greeting': 'Hi!{{name}}',
  'dashboard.mySubscription': '我的订阅',
  'dashboard.noSubscription': '无订阅·Free',
  'dashboard.expires': '到期时间',
  'dashboard.permanent': '永久有效',
  'dashboard.trafficReset': '流量重置',
  'dashboard.resetByPlan': '按套餐周期重置',
  'dashboard.noReset': '无需重置',
  'dashboard.remaining': '可用流量',
  'dashboard.accountBalance': '账户余额',
  'dashboard.commissionBalance': '佣金余额',
  'dashboard.recommended': '套餐推荐',
  'dashboard.popular': '热门推荐',
  'dashboard.buyNow': '立即购买',
  'dashboard.recommendedFixed': '每月流量：100G / 设备限制：2台',
  'dashboard.monthlyTraffic': '每月流量：{{traffic}} / 带宽速率：{{bandwidth}}',
  'dashboard.deviceLimit': '设备限制：{{devices}} / 使用周期：{{period}}',
  'dashboard.bandwidthUnlimited': '不限速',
  'dashboard.devicesUnlimited': '无限',
  'dashboard.devicesCount': '{{count}} 台',
  'dashboard.periodPermanent': '永久',
  'dashboard.periodMonthly': '按月重置',
  'dashboard.download': '下载',
  'dashboard.tutorial': '查看教程',
  'dashboard.downloadApp': '立即下载APP',
  'dashboard.moreDevices': '更多设备',
  'dashboard.lessDevices': '收起更多设备',
  'dashboard.latestNotice': '最新公告',
  'dashboard.waitingUpdate': '等待更新',
  'dashboard.noNotice': '暂无官方公告',
  'dashboard.noNoticeDesc': '官方公告发布后会第一时间显示在这里。',
  'dashboard.community': 'Telegram群组',
  'dashboard.support': 'Telegram客服',
  'dashboard.subscriptionUrl': '第三方客户端订阅链接',
  'dashboard.urlUnavailable': '订阅链接暂不可用',
  'dashboard.urlCopied': '订阅链接已复制',
  'dashboard.copyFailed': '复制失败，请稍后重试',
  'dashboard.quickImport': '快速导入',
  'dashboard.openImport': '打开客户端导入中心',
  'dashboard.importUnavailable': '快速导入暂不可用',
  'dashboard.importLaunched': '正在打开 {{name}}',
  'dashboard.importTo': '导入到 {{name}}',
  'dashboard.qrAlt': '订阅二维码',
  'dashboard.qrHelp': '扫描二维码导入订阅到',
  'dashboard.qrUnavailable': '订阅二维码暂不可用',
  'dashboard.trafficStats': '订阅流量统计',
  'dashboard.usedAndRemaining': '已用与剩余流量',
  'dashboard.used': '已用流量',
  'dashboard.total': '总流量',
  'dashboard.goSubscription': '前往订阅中心 →',
  'period.month': '月付',
  'period.quarter': '季付',
  'period.halfYear': '半年付',
  'period.year': '年付',
  'period.twoYears': '两年付',
  'period.threeYears': '三年付',
  'period.onetime': '一次性',
  'period.reset': '重置流量包',
  'client.android': '安卓设备安装包',
  'client.harmony': '鸿蒙设备安装包',
  'client.desktop': '桌面端安装程序',
  'client.appStore': '前往应用商店安装',
  'client.appleSilicon': 'Apple Silicon 芯片',
  'client.intel': 'Intel 芯片',
  'traffic.title': '流量统计', 'traffic.used': '已用流量', 'traffic.total': '总流量：', 'traffic.remaining': '剩余流量：', 'traffic.autoReset': '套餐流量会按订阅周期自动重置。', 'traffic.permanent': '永久流量套餐用完为止。',
  'traffic.records': '流量记录', 'traffic.recordsDesc': '按日期查看上传、下载与倍率明细', 'traffic.refresh': '刷新', 'traffic.date': '日期', 'traffic.upload': '上传流量', 'traffic.download': '下载流量', 'traffic.sum': '合计流量', 'traffic.loading': '流量记录加载中...', 'traffic.collapse': '收起明细', 'traffic.expand': '展开明细', 'traffic.rate': '倍率', 'traffic.noRecords': '暂无流量记录',
  'plans.periodic': '周期套餐', 'plans.permanent': '永久套餐', 'plans.monthlyReset': '每月重置', 'plans.untilUsed': '用完为止', 'plans.onetime': '一次性套餐', 'plans.recurring': '周期订阅', 'plans.traffic': '套餐流量：', 'plans.swipe': '', 'plans.features': '套餐内容', 'plans.period': '套餐周期', 'plans.payment': '支付方式', 'plans.alipay': '支付宝', 'plans.coupon': '优惠券', 'plans.couponPlaceholder': '👋 有优惠券？请在此输入，没有则忽略', 'plans.validating': '验证中...', 'plans.validateCoupon': '验证优惠券', 'plans.invoice': '支付账单', 'plans.name': '套餐名称', 'plans.original': '原价', 'plans.payable': '实付金额', 'plans.creating': '创建订单中...', 'plans.secure': '安全支付',
  'plans.featureTrafficPermanent': '流量：获得 {{traffic}}GB流量，用完为止永不过期', 'plans.featureTrafficPeriodic': '流量：获得{{traffic}}GB流量，每月重置', 'plans.featureTrafficFlagship': '流量：每月无限流量，请合理使用', 'plans.featureDeviceUnlimited': '设备：无限设备同时在线', 'plans.featureDeviceLimited': '设备：支持最多 {{count}} 台设备同时在线', 'plans.featureBandwidth': '带宽：万兆峰值4K秒开，不限速率', 'plans.featureBandwidthPermanent': '带宽：万兆峰值4K秒开，不限速率', 'plans.featureBandwidthPeriodic': '带宽：万兆峰值4K秒开，不限速率', 'plans.featureRate': '安全：无记录、无广告、无追踪', 'plans.featureUnlock': '解锁：ChatGPT、Tiktok、Netflix 等服务', 'plans.featureFor': '适用：游戏娱乐、外贸电商、新媒体运营...', 'plans.featureDefault': '游戏娱乐、外贸电商、新媒体运营...',
  'plans.pending': '待支付订单', 'plans.pendingDesc': '检测到你有一笔待支付订单，请先完成支付或取消订单。', 'plans.orderedAt': '下单时间：', 'plans.paying': '支付中...', 'plans.cancelling': '取消中...', 'plans.cancel': '取消订单',
  'theme.light': '切换到浅色模式', 'theme.dark': '切换到深色模式',
  'tickets.hero': '遇到问题？提交服务工单', 'tickets.heroDesc': '服务团队会尽快回复，请在工单详情中继续沟通。', 'tickets.new': '新建工单', 'tickets.subject': '主题', 'tickets.level': '等级', 'tickets.status': '状态', 'tickets.createdAt': '创建时间', 'tickets.updatedAt': '更新时间', 'tickets.actions': '操作', 'tickets.loading': '工单加载中...', 'tickets.view': '查看', 'tickets.close': '关闭', 'tickets.empty': '暂无工单记录',
  'tickets.low': '低级', 'tickets.medium': '中级', 'tickets.high': '高级', 'tickets.closed': '已关闭', 'tickets.replied': '已回复', 'tickets.waiting': '待回复', 'tickets.detail': '工单详情', 'tickets.loadingChat': '正在加载工单会话...', 'tickets.chatLoading': '会话加载中...', 'tickets.me': '我', 'tickets.admin': '管理员', 'tickets.replyPlaceholder': '输入内容回复工单', 'tickets.waitAdminHint': '请等待客服回复后再继续留言', 'tickets.sending': '发送中...', 'tickets.send': '发送', 'tickets.newDesc': '请填写问题信息，我们会尽快处理。', 'tickets.content': '工单内容', 'tickets.cancel': '取消', 'tickets.submitting': '提交中...', 'tickets.submit': '提交工单',
  'settings.wallet': '我的钱包', 'settings.walletDesc': '包含可用钱包余额和佣金钱包余额', 'settings.balance': '账户余额', 'settings.commission': '佣金余额', 'settings.deposit': '充值', 'settings.transfer': '划转', 'settings.withdraw': '提现', 'settings.resetPassword': '重置密码', 'settings.oldPassword': '请输入您的原有登录密码', 'settings.newPassword': '请输入你的新登录密码', 'settings.confirmPassword': '请再次输入新登录密码', 'settings.resetting': '重置中...', 'settings.mySubscription': '我的订阅', 'settings.trafficBalance': '流量余额: ', 'settings.subscriptionCenter': '订阅中心', 'settings.resetSubscription': '重置订阅', 'settings.emailReminder': '邮件提醒', 'settings.expireReminder': '到期邮件提醒', 'settings.trafficReminder': '流量邮件提醒', 'settings.enabled': '已开启', 'settings.disabled': '已关闭', 'settings.enable': '开启', 'settings.disable': '关闭', 'settings.saveReminder': '保存通知设置', 'settings.resetTitle': '确认重置订阅信息？', 'settings.resetDesc': '重置后旧订阅会失效，需要在所有客户端重新导入。', 'settings.confirmReset': '确认重置',
  'common.user': '用户', 'toast.ticketSubmitted': '工单已提交', 'toast.ticketSubmitFailed': '工单提交失败，请稍后重试', 'toast.ticketClosed': '工单已关闭', 'toast.ticketCloseFailed': '关闭工单失败，请稍后重试', 'toast.replySent': '回复已发送', 'toast.replyFailed': '回复发送失败，请稍后重试', 'toast.ticketRequired': '请填写工单主题和内容', 'toast.passwordChanged': '密码修改成功', 'toast.passwordFailed': '密码修改失败，请稍后重试', 'toast.reminderSaved': '通知设置已保存', 'toast.reminderFailed': '通知设置保存失败', 'toast.subscriptionReset': '订阅信息已重置，请重新导入', 'toast.subscriptionResetFailed': '重置订阅信息失败', 'toast.passwordShort': '密码不能小于 8 位', 'toast.passwordMismatch': '两次输入的新密码不一致',
  'invite.title': '邀请佣金', 'invite.current': '当前佣金余额', 'invite.count': '邀请数量', 'invite.rate': '佣金比例', 'invite.pending': '确认中的佣金', 'invite.total': '累计佣金', 'invite.manage': '邀请码管理', 'invite.generating': '生成中...', 'invite.generate': '生成邀请码', 'invite.code': '邀请码: ', 'invite.empty': '暂无邀请码，点击右上角生成。', 'invite.share': '复制邀请链接，分享给好友，好友通过链接注册，您将获得佣金。', 'invite.records': '佣金记录', 'invite.createdAt': '创建时间', 'invite.orderAmount': '订单金额', 'invite.commission': '佣金', 'invite.noRecords': '暂无佣金记录', 'invite.withdrawTitle': '推广佣金提现', 'invite.withdrawDesc': '填写提现渠道与收款账号。', 'invite.account': '请输入收款账号', 'invite.submitWithdraw': '提交提现', 'invite.transferTitle': '划转佣金到账户余额', 'invite.transferDesc': '输入需要划转的佣金金额。', 'invite.amount': '请输入划转金额', 'invite.confirmTransfer': '确认划转',
  'orders.center': '订单中心', 'orders.status': '订单状态', 'orders.count': '订单总数', 'orders.pending': '待支付', 'orders.completed': '已完成', 'orders.cancelled': '已取消', 'orders.totalAmount': '累计金额', 'orders.list': '订单列表', 'orders.listDesc': '查看订单状态与金额。', 'orders.all': '全部', 'orders.createdAt': '创建时间：', 'orders.detail': '订单详情', 'orders.detailDesc': '查看订单信息与当前操作。', 'orders.polling': '每 10 秒自动轮询状态', 'orders.updating': '当前订单状态更新中。', 'orders.traffic': '商品流量', 'orders.statusDesc': '订单状态说明', 'orders.summary': '订单摘要', 'orders.price': '商品价格', 'orders.balance': '余额支付', 'orders.discount': '抵扣金额', 'orders.fee': '支付手续费', 'orders.total': '总计', 'orders.continue': '继续支付', 'orders.refresh': '刷新详情', 'orders.statusPending': '订单已生成，等待完成支付', 'orders.statusProcessing': '订单已支付，系统正在处理开通', 'orders.statusCancelled': '订单已取消，不可继续支付', 'orders.statusCompleted': '订单已完成并已开通', 'orders.statusOffset': '订单已被折抵处理',
} as const

export type TranslationKey = keyof typeof zhCN
type Dictionary = Record<TranslationKey, string>

const dictionaries: Record<AppLocale, Dictionary> = {
  'zh-CN': zhCN,
  'zh-TW': {
    ...zhCN,
    'nav.dashboard': '我的主頁', 'nav.plans': '購買套餐', 'nav.knowledge': '使用教程', 'nav.tickets': '服務工單', 'nav.traffic': '流量記錄', 'nav.orders': '我的訂單', 'nav.invite': '我的邀請', 'nav.all': '全部選單',
    'header.settings': '帳號設定', 'header.logout': '退出登入', 'header.language': '語言',
    'dashboard.pending': '你有一筆待支付訂單', 'dashboard.orderNo': '訂單號：', 'dashboard.plan': '套餐：', 'dashboard.amount': '訂單金額：', 'dashboard.payNow': '立即支付',
    'dashboard.greeting': 'Hi!{{name}}', 'dashboard.mySubscription': '我的訂閱', 'dashboard.noSubscription': '無訂閱·Free', 'dashboard.expires': '到期時間', 'dashboard.permanent': '永久有效', 'dashboard.trafficReset': '流量重置', 'dashboard.resetByPlan': '按套餐週期重置',     'dashboard.noReset': '無需重置', 'dashboard.remaining': '可用流量', 'dashboard.accountBalance': '賬戶餘額', 'dashboard.commissionBalance': '佣金餘額',
    'dashboard.recommended': '套餐推薦', 'dashboard.popular': '熱門推薦', 'dashboard.buyNow': '立即購買', 'dashboard.recommendedFixed': '每月流量：100G / 設備限制：2台', 'dashboard.monthlyTraffic': '每月流量：{{traffic}} / 頻寬速率：{{bandwidth}}', 'dashboard.deviceLimit': '設備限制：{{devices}} / 使用週期：{{period}}', 'dashboard.bandwidthUnlimited': '不限速', 'dashboard.devicesUnlimited': '無限', 'dashboard.devicesCount': '{{count}} 台', 'dashboard.periodPermanent': '永久', 'dashboard.periodMonthly': '按月重置',
    'dashboard.download': '下載', 'dashboard.tutorial': '查看教程', 'dashboard.downloadApp': '立即下載APP', 'dashboard.moreDevices': '更多設備', 'dashboard.lessDevices': '收起更多設備', 'dashboard.latestNotice': '最新公告', 'dashboard.waitingUpdate': '等待更新', 'dashboard.noNotice': '暫無官方公告', 'dashboard.noNoticeDesc': '官方公告發布後會第一時間顯示在這裡。', 'dashboard.community': 'Telegram 群組', 'dashboard.support': 'Telegram 客服',
    'dashboard.subscriptionUrl': '第三方客戶端訂閱連結', 'dashboard.urlUnavailable': '訂閱連結暫不可用', 'dashboard.urlCopied': '訂閱連結已複製', 'dashboard.copyFailed': '複製失敗，請稍後重試', 'dashboard.quickImport': '快速匯入', 'dashboard.openImport': '開啟客戶端匯入中心', 'dashboard.importUnavailable': '快速匯入暫不可用', 'dashboard.qrAlt': '訂閱二維碼', 'dashboard.qrHelp': '掃描二維碼匯入訂閱到', 'dashboard.qrUnavailable': '訂閱二維碼暫不可用',
    'dashboard.trafficStats': '訂閱流量統計', 'dashboard.usedAndRemaining': '已用與剩餘流量', 'dashboard.used': '已用流量', 'dashboard.total': '總流量', 'dashboard.goSubscription': '前往訂閱中心 →',
    'period.month': '月付', 'period.quarter': '季付', 'period.halfYear': '半年付', 'period.year': '年付', 'period.twoYears': '兩年付', 'period.threeYears': '三年付', 'period.onetime': '一次性', 'period.reset': '重置流量包',
    'client.android': 'Android 設備安裝包', 'client.harmony': '鴻蒙設備安裝包', 'client.desktop': '桌面端安裝程式', 'client.appStore': '前往應用商店安裝', 'client.appleSilicon': 'Apple Silicon 晶片', 'client.intel': 'Intel 晶片',
  },
  'en-US': {
    ...zhCN,
    'nav.dashboard': 'Dashboard', 'nav.plans': 'Plans', 'nav.knowledge': 'Tutorials', 'nav.tickets': 'Tickets', 'nav.traffic': 'Traffic', 'nav.orders': 'Orders', 'nav.invite': 'Invites', 'nav.all': 'All Menu',
    'header.cdkey': 'Redeem CDKEY', 'header.language': 'Language', 'header.settings': 'Account Settings', 'header.logout': 'Log Out',
    'dashboard.pending': 'You have an unpaid order', 'dashboard.orderNo': 'Order No.: ', 'dashboard.plan': 'Plan: ', 'dashboard.amount': 'Amount: ', 'dashboard.payNow': 'Pay Now',
    'dashboard.greeting': 'Hi!{{name}}', 'dashboard.mySubscription': 'My Subscription', 'dashboard.noSubscription': 'No Subscription · Free', 'dashboard.expires': 'Expires', 'dashboard.permanent': 'Permanent', 'dashboard.trafficReset': 'Traffic Reset', 'dashboard.resetByPlan': 'Reset by billing cycle',     'dashboard.noReset': 'No reset required', 'dashboard.remaining': 'Available Traffic', 'dashboard.accountBalance': 'Account Balance', 'dashboard.commissionBalance': 'Commission Balance',
    'dashboard.recommended': 'Recommended Plan', 'dashboard.popular': 'Popular', 'dashboard.buyNow': 'Buy Now', 'dashboard.recommendedFixed': 'Monthly traffic: 100G / Devices: 2', 'dashboard.monthlyTraffic': 'Monthly traffic: {{traffic}} / Bandwidth: {{bandwidth}}', 'dashboard.deviceLimit': 'Devices: {{devices}} / Duration: {{period}}', 'dashboard.bandwidthUnlimited': 'Unlimited', 'dashboard.devicesUnlimited': 'Unlimited', 'dashboard.devicesCount': '{{count}} devices', 'dashboard.periodPermanent': 'Permanent', 'dashboard.periodMonthly': 'Monthly reset', 'dashboard.importLaunched': 'Opening {{name}}', 'dashboard.importTo': 'Import to {{name}}',
    'dashboard.download': 'Download', 'dashboard.tutorial': 'View Tutorial', 'dashboard.downloadApp': 'Download App Now', 'dashboard.moreDevices': 'More Devices', 'dashboard.lessDevices': 'Show Less', 'dashboard.latestNotice': 'Latest Notice', 'dashboard.waitingUpdate': 'Waiting for update', 'dashboard.noNotice': 'No notices yet', 'dashboard.noNoticeDesc': 'Official notices will appear here as soon as they are published.', 'dashboard.community': 'Telegram Group', 'dashboard.support': 'Telegram Support',
    'dashboard.subscriptionUrl': 'Third-party Client Subscription URL', 'dashboard.urlUnavailable': 'Subscription URL unavailable', 'dashboard.urlCopied': 'Subscription URL copied', 'dashboard.copyFailed': 'Copy failed. Please try again later.', 'dashboard.quickImport': 'Quick Import', 'dashboard.openImport': 'Open client import center', 'dashboard.importUnavailable': 'Quick import unavailable', 'dashboard.qrAlt': 'Subscription QR code', 'dashboard.qrHelp': 'Scan the QR code to import into', 'dashboard.qrUnavailable': 'Subscription QR code unavailable',
    'dashboard.trafficStats': 'Subscription Traffic', 'dashboard.usedAndRemaining': 'Used and remaining traffic', 'dashboard.used': 'Used Traffic', 'dashboard.total': 'Total Traffic', 'dashboard.goSubscription': 'Go to subscription center →',
    'period.month': 'Monthly', 'period.quarter': 'Quarterly', 'period.halfYear': 'Half-year', 'period.year': 'Yearly', 'period.twoYears': 'Two-year', 'period.threeYears': 'Three-year', 'period.onetime': 'One-time', 'period.reset': 'Traffic reset package',
    'client.android': 'Android installer', 'client.harmony': 'HarmonyOS installer', 'client.desktop': 'Desktop installer', 'client.appStore': 'Install from the App Store', 'client.appleSilicon': 'Apple Silicon chip', 'client.intel': 'Intel chip',
    'traffic.title': 'Traffic Statistics', 'traffic.used': 'Used Traffic', 'traffic.total': 'Total: ', 'traffic.remaining': 'Remaining: ', 'traffic.autoReset': 'Plan traffic resets automatically every billing cycle.', 'traffic.permanent': 'Permanent traffic is available until fully used.',
    'traffic.records': 'Traffic Records', 'traffic.recordsDesc': 'View upload, download and rate details by date', 'traffic.refresh': 'Refresh', 'traffic.date': 'Date', 'traffic.upload': 'Upload', 'traffic.download': 'Download', 'traffic.sum': 'Total Traffic', 'traffic.loading': 'Loading traffic records...', 'traffic.collapse': 'Collapse details', 'traffic.expand': 'Expand details', 'traffic.rate': 'Rate', 'traffic.noRecords': 'No traffic records',
    'plans.periodic': 'Recurring Plans', 'plans.permanent': 'Permanent Plans', 'plans.monthlyReset': 'Monthly reset', 'plans.untilUsed': 'Until fully used', 'plans.onetime': 'One-time plan', 'plans.recurring': 'Recurring subscription', 'plans.traffic': 'Traffic: ', 'plans.swipe': '', 'plans.features': 'Plan Content', 'plans.period': 'Billing Cycle', 'plans.payment': 'Payment Method', 'plans.alipay': 'Alipay', 'plans.coupon': 'Coupon', 'plans.couponPlaceholder': '👋 Enter a coupon code here, or leave blank', 'plans.validating': 'Validating...', 'plans.validateCoupon': 'Validate Coupon', 'plans.invoice': 'Payment Summary', 'plans.name': 'Plan Name', 'plans.original': 'Original Price', 'plans.payable': 'Amount Due', 'plans.creating': 'Creating order...', 'plans.secure': 'Secure Payment',
    'plans.featureTrafficPermanent': 'Traffic: {{traffic}}GB, valid until fully used and never expires', 'plans.featureTrafficPeriodic': 'Traffic: {{traffic}}GB monthly, resets every month', 'plans.featureTrafficFlagship': 'Traffic: unlimited monthly traffic, please use reasonably', 'plans.featureDeviceUnlimited': 'Devices: unlimited simultaneous devices', 'plans.featureDeviceLimited': 'Devices: up to {{count}} simultaneous devices', 'plans.featureBandwidth': 'Bandwidth: 10G peak, instant 4K, no speed limit', 'plans.featureBandwidthPermanent': 'Bandwidth: 10G peak, instant 4K, no speed limit', 'plans.featureBandwidthPeriodic': 'Bandwidth: 10G peak, instant 4K, no speed limit', 'plans.featureRate': 'Security: no logs, no ads, no tracking', 'plans.featureUnlock': 'Unlocks: ChatGPT, TikTok, Netflix and other services', 'plans.featureFor': 'Suitable for: gaming, entertainment, cross-border ecommerce, new media operations...', 'plans.featureDefault': 'Gaming, entertainment, cross-border ecommerce, new media operations...',
    'plans.pending': 'Unpaid Order', 'plans.pendingDesc': 'You have an unpaid order. Please complete payment or cancel it first.', 'plans.orderedAt': 'Ordered at: ', 'plans.paying': 'Paying...', 'plans.cancelling': 'Cancelling...', 'plans.cancel': 'Cancel Order',
    'theme.light': 'Switch to light mode', 'theme.dark': 'Switch to dark mode',
    'tickets.hero': 'Need help? Submit a support ticket', 'tickets.heroDesc': 'Our support team will reply soon. Continue the conversation in the ticket details.', 'tickets.new': 'New Ticket', 'tickets.subject': 'Subject', 'tickets.level': 'Priority', 'tickets.status': 'Status', 'tickets.createdAt': 'Created At', 'tickets.updatedAt': 'Updated At', 'tickets.actions': 'Actions', 'tickets.loading': 'Loading tickets...', 'tickets.view': 'View', 'tickets.close': 'Close', 'tickets.empty': 'No ticket records',
    'tickets.low': 'Low', 'tickets.medium': 'Medium', 'tickets.high': 'High', 'tickets.closed': 'Closed', 'tickets.replied': 'Replied', 'tickets.waiting': 'Waiting', 'tickets.detail': 'Ticket Details', 'tickets.loadingChat': 'Loading ticket conversation...', 'tickets.chatLoading': 'Loading conversation...', 'tickets.me': 'Me', 'tickets.admin': 'Admin', 'tickets.replyPlaceholder': 'Enter your reply', 'tickets.waitAdminHint': 'Please wait for support to reply before sending another message', 'tickets.sending': 'Sending...', 'tickets.send': 'Send', 'tickets.newDesc': 'Describe the issue and we will help as soon as possible.', 'tickets.content': 'Message', 'tickets.cancel': 'Cancel', 'tickets.submitting': 'Submitting...', 'tickets.submit': 'Submit Ticket',
    'settings.wallet': 'My Wallet', 'settings.walletDesc': 'Includes account and commission balances', 'settings.balance': 'Account Balance', 'settings.commission': 'Commission Balance', 'settings.deposit': 'Deposit', 'settings.transfer': 'Transfer', 'settings.withdraw': 'Withdraw', 'settings.resetPassword': 'Reset Password', 'settings.oldPassword': 'Enter your current password', 'settings.newPassword': 'Enter your new password', 'settings.confirmPassword': 'Enter your new password again', 'settings.resetting': 'Resetting...', 'settings.mySubscription': 'My Subscription', 'settings.trafficBalance': 'Traffic balance: ', 'settings.subscriptionCenter': 'Subscription Center', 'settings.resetSubscription': 'Reset Subscription', 'settings.emailReminder': 'Email Reminders', 'settings.expireReminder': 'Expiration reminder', 'settings.trafficReminder': 'Traffic reminder', 'settings.enabled': 'Enabled', 'settings.disabled': 'Disabled', 'settings.enable': 'Enable', 'settings.disable': 'Disable', 'settings.saveReminder': 'Save Reminder Settings', 'settings.resetTitle': 'Reset subscription information?', 'settings.resetDesc': 'The old subscription will stop working. Import it again on all clients.', 'settings.confirmReset': 'Confirm Reset',
    'common.user': 'User', 'toast.ticketSubmitted': 'Ticket submitted', 'toast.ticketSubmitFailed': 'Ticket submission failed. Please try again later.', 'toast.ticketClosed': 'Ticket closed', 'toast.ticketCloseFailed': 'Failed to close ticket. Please try again later.', 'toast.replySent': 'Reply sent', 'toast.replyFailed': 'Failed to send reply. Please try again later.', 'toast.ticketRequired': 'Enter a subject and message', 'toast.passwordChanged': 'Password updated', 'toast.passwordFailed': 'Failed to update password. Please try again later.', 'toast.reminderSaved': 'Reminder settings saved', 'toast.reminderFailed': 'Failed to save reminder settings', 'toast.subscriptionReset': 'Subscription reset. Import it again.', 'toast.subscriptionResetFailed': 'Failed to reset subscription', 'toast.passwordShort': 'Password must contain at least 8 characters', 'toast.passwordMismatch': 'The new passwords do not match',
    'invite.title': 'Invite Commission', 'invite.current': 'Current commission balance', 'invite.count': 'Invites', 'invite.rate': 'Commission rate', 'invite.pending': 'Pending commission', 'invite.total': 'Total commission', 'invite.manage': 'Invite Code Management', 'invite.generating': 'Generating...', 'invite.generate': 'Generate Invite Code', 'invite.code': 'Invite code: ', 'invite.empty': 'No invite codes. Generate one in the top-right corner.', 'invite.share': 'Copy your invite link and share it with friends. You will earn commission when they register.', 'invite.records': 'Commission Records', 'invite.createdAt': 'Created At', 'invite.orderAmount': 'Order Amount', 'invite.commission': 'Commission', 'invite.noRecords': 'No commission records', 'invite.withdrawTitle': 'Withdraw Commission', 'invite.withdrawDesc': 'Enter a withdrawal channel and receiving account.', 'invite.account': 'Enter receiving account', 'invite.submitWithdraw': 'Submit Withdrawal', 'invite.transferTitle': 'Transfer Commission to Balance', 'invite.transferDesc': 'Enter the commission amount to transfer.', 'invite.amount': 'Enter transfer amount', 'invite.confirmTransfer': 'Confirm Transfer',
    'orders.center': 'Order Center', 'orders.status': 'Order Status', 'orders.count': 'Total Orders', 'orders.pending': 'Pending', 'orders.completed': 'Completed', 'orders.cancelled': 'Cancelled', 'orders.totalAmount': 'Total Amount', 'orders.list': 'Order List', 'orders.listDesc': 'View order status and amounts.', 'orders.all': 'All', 'orders.createdAt': 'Created at: ', 'orders.detail': 'Order Details', 'orders.detailDesc': 'View order information and available actions.', 'orders.polling': 'Polling status every 10 seconds', 'orders.updating': 'Order status is updating.', 'orders.traffic': 'Plan Traffic', 'orders.statusDesc': 'Status Details', 'orders.summary': 'Order Summary', 'orders.price': 'Plan Price', 'orders.balance': 'Balance Payment', 'orders.discount': 'Discount', 'orders.fee': 'Handling Fee', 'orders.total': 'Total', 'orders.continue': 'Continue Payment', 'orders.refresh': 'Refresh Details', 'orders.statusPending': 'Order created, waiting for payment', 'orders.statusProcessing': 'Payment received, activating your plan', 'orders.statusCancelled': 'Order cancelled and cannot be paid', 'orders.statusCompleted': 'Order completed and activated', 'orders.statusOffset': 'Order offset completed',
  },
  'ja-JP': {
    ...zhCN,
    'nav.dashboard': 'ホーム', 'nav.plans': 'プラン購入', 'nav.knowledge': '使い方', 'nav.tickets': 'サポート', 'nav.traffic': '通信量', 'nav.orders': '注文履歴', 'nav.invite': '招待', 'nav.all': '全メニュー',
    'header.cdkey': 'CDKEY 交換', 'header.language': '言語', 'header.settings': 'アカウント設定', 'header.logout': 'ログアウト',
    'dashboard.pending': '未払いの注文があります', 'dashboard.orderNo': '注文番号：', 'dashboard.plan': 'プラン：', 'dashboard.amount': '注文金額：', 'dashboard.payNow': '今すぐ支払う',
    'dashboard.greeting': 'Hi!{{name}}', 'dashboard.mySubscription': 'マイサブスクリプション', 'dashboard.noSubscription': '未契約·Free', 'dashboard.expires': '有効期限', 'dashboard.permanent': '無期限', 'dashboard.trafficReset': '通信量リセット', 'dashboard.resetByPlan': '契約期間ごとにリセット',     'dashboard.noReset': 'リセット不要', 'dashboard.remaining': '利用可能通信量', 'dashboard.accountBalance': 'アカウント残高', 'dashboard.commissionBalance': 'コミッション残高',
    'dashboard.recommended': 'おすすめプラン', 'dashboard.popular': '人気', 'dashboard.buyNow': '今すぐ購入', 'dashboard.recommendedFixed': '月間通信量：100G / デバイス：2台', 'dashboard.monthlyTraffic': '月間通信量：{{traffic}} / 帯域幅：{{bandwidth}}', 'dashboard.deviceLimit': 'デバイス：{{devices}} / 期間：{{period}}', 'dashboard.bandwidthUnlimited': '速度制限なし', 'dashboard.devicesUnlimited': '無制限', 'dashboard.devicesCount': '{{count}} 台', 'dashboard.periodPermanent': '永久', 'dashboard.periodMonthly': '毎月リセット', 'dashboard.importLaunched': '{{name}} を開いています', 'dashboard.importTo': '{{name}} にインポート',
    'dashboard.latestNotice': '最新のお知らせ', 'dashboard.waitingUpdate': '更新待ち', 'dashboard.noNotice': 'お知らせはありません', 'dashboard.noNoticeDesc': '公式のお知らせは公開後すぐにここに表示されます。', 'dashboard.community': 'Telegram グループ', 'dashboard.support': 'Telegram サポート', 'dashboard.download': 'ダウンロード', 'dashboard.tutorial': 'チュートリアルを見る', 'dashboard.downloadApp': '今すぐAPPをダウンロード', 'dashboard.moreDevices': 'その他のデバイス', 'dashboard.lessDevices': '閉じる',
    'dashboard.subscriptionUrl': 'サードパーティクライアント購読リンク', 'dashboard.urlUnavailable': 'URL は利用できません', 'dashboard.urlCopied': 'URL をコピーしました', 'dashboard.copyFailed': 'コピーに失敗しました。後でもう一度お試しください。', 'dashboard.quickImport': 'クイックインポート', 'dashboard.openImport': 'クライアントインポートを開く', 'dashboard.importUnavailable': 'クイックインポートは利用できません', 'dashboard.qrAlt': 'サブスクリプション QR コード', 'dashboard.qrHelp': 'QR コードをスキャンしてインポート', 'dashboard.qrUnavailable': 'QR コードは利用できません',
    'dashboard.trafficStats': '通信量統計', 'dashboard.usedAndRemaining': '使用済みと残りの通信量', 'dashboard.used': '使用済み', 'dashboard.total': '合計通信量', 'dashboard.goSubscription': 'サブスクリプションセンターへ →',
    'period.month': '月払い', 'period.quarter': '四半期払い', 'period.halfYear': '半年払い', 'period.year': '年払い', 'period.twoYears': '2年払い', 'period.threeYears': '3年払い', 'period.onetime': '買い切り', 'period.reset': '通信量リセット',
    'client.android': 'Android インストーラー', 'client.harmony': 'HarmonyOS インストーラー', 'client.desktop': 'デスクトップ用インストーラー', 'client.appStore': 'App Store からインストール', 'client.appleSilicon': 'Apple Silicon チップ', 'client.intel': 'Intel チップ',
  },
  'de-DE': {
    ...zhCN,
    'nav.dashboard': 'Startseite', 'nav.plans': 'Tarife', 'nav.knowledge': 'Anleitung', 'nav.tickets': 'Support-Tickets', 'nav.traffic': 'Datenverkehr', 'nav.orders': 'Bestellungen', 'nav.invite': 'Einladungen', 'nav.all': 'Alle Menüs',
    'header.cdkey': 'CDKEY einlösen', 'header.language': 'Sprache', 'header.settings': 'Kontoeinstellungen', 'header.logout': 'Abmelden',
    'dashboard.pending': 'Du hast eine unbezahlte Bestellung', 'dashboard.orderNo': 'Bestellnummer: ', 'dashboard.plan': 'Tarif: ', 'dashboard.amount': 'Betrag: ', 'dashboard.payNow': 'Jetzt bezahlen',
    'dashboard.greeting': 'Hi!{{name}}', 'dashboard.mySubscription': 'Mein Abonnement', 'dashboard.noSubscription': 'Kein Abo · Free', 'dashboard.expires': 'Gültig bis', 'dashboard.permanent': 'Dauerhaft', 'dashboard.trafficReset': 'Datenreset', 'dashboard.resetByPlan': 'Nach Abrechnungszeitraum',     'dashboard.noReset': 'Kein Reset erforderlich', 'dashboard.remaining': 'Verfügbares Volumen', 'dashboard.accountBalance': 'Kontostand', 'dashboard.commissionBalance': 'Provisionsguthaben',
    'dashboard.recommended': 'Empfohlener Tarif', 'dashboard.popular': 'Beliebt', 'dashboard.buyNow': 'Jetzt kaufen', 'dashboard.recommendedFixed': 'Monatlich: 100G / Geräte: 2', 'dashboard.monthlyTraffic': 'Monatlich: {{traffic}} / Bandbreite: {{bandwidth}}', 'dashboard.deviceLimit': 'Geräte: {{devices}} / Laufzeit: {{period}}', 'dashboard.bandwidthUnlimited': 'Unbegrenzt', 'dashboard.devicesUnlimited': 'Unbegrenzt', 'dashboard.devicesCount': '{{count}} Geräte', 'dashboard.periodPermanent': 'Dauerhaft', 'dashboard.periodMonthly': 'Monatlicher Reset', 'dashboard.importLaunched': '{{name}} wird geöffnet', 'dashboard.importTo': 'In {{name}} importieren',
    'dashboard.download': 'Download', 'dashboard.tutorial': 'Anleitung ansehen', 'dashboard.downloadApp': 'APP jetzt herunterladen', 'dashboard.moreDevices': 'Weitere Geräte', 'dashboard.lessDevices': 'Weniger anzeigen', 'dashboard.latestNotice': 'Neueste Meldung', 'dashboard.waitingUpdate': 'Warte auf Aktualisierung', 'dashboard.noNotice': 'Keine Meldungen', 'dashboard.noNoticeDesc': 'Offizielle Meldungen werden nach Veröffentlichung hier angezeigt.', 'dashboard.community': 'Telegram-Gruppe', 'dashboard.support': 'Telegram-Support',
    'dashboard.subscriptionUrl': 'Abo-Link fuer Drittanbieter-Clients', 'dashboard.urlUnavailable': 'Abo-Link nicht verfügbar', 'dashboard.urlCopied': 'Abo-Link kopiert', 'dashboard.copyFailed': 'Kopieren fehlgeschlagen. Bitte später erneut versuchen.', 'dashboard.quickImport': 'Schnellimport', 'dashboard.openImport': 'Client-Import öffnen', 'dashboard.importUnavailable': 'Schnellimport nicht verfügbar', 'dashboard.qrAlt': 'Abo-QR-Code', 'dashboard.qrHelp': 'QR-Code scannen und importieren in', 'dashboard.qrUnavailable': 'Abo-QR-Code nicht verfügbar',
    'dashboard.trafficStats': 'Abo-Datenverkehr', 'dashboard.usedAndRemaining': 'Verbrauchtes und verbleibendes Volumen', 'dashboard.used': 'Verbraucht', 'dashboard.total': 'Gesamtvolumen', 'dashboard.goSubscription': 'Zum Abo-Center →',
    'period.month': 'Monatlich', 'period.quarter': 'Vierteljährlich', 'period.halfYear': 'Halbjährlich', 'period.year': 'Jährlich', 'period.twoYears': 'Zwei Jahre', 'period.threeYears': 'Drei Jahre', 'period.onetime': 'Einmalig', 'period.reset': 'Daten zurücksetzen',
    'client.android': 'Android-Installationspaket', 'client.harmony': 'HarmonyOS-Installationspaket', 'client.desktop': 'Desktop-Installationsprogramm', 'client.appStore': 'Im App Store installieren', 'client.appleSilicon': 'Apple-Silicon-Chip', 'client.intel': 'Intel-Chip',
  },
  'ko-KR': {
    ...zhCN,
    'nav.dashboard': '홈', 'nav.plans': '요금제 구매', 'nav.knowledge': '사용 안내', 'nav.tickets': '고객 지원', 'nav.traffic': '트래픽 기록', 'nav.orders': '내 주문', 'nav.invite': '내 초대', 'nav.all': '전체 메뉴',
    'header.cdkey': 'CDKEY 교환', 'header.language': '언어', 'header.settings': '계정 설정', 'header.logout': '로그아웃',
    'dashboard.pending': '결제 대기 중인 주문이 있습니다', 'dashboard.orderNo': '주문 번호: ', 'dashboard.plan': '요금제: ', 'dashboard.amount': '주문 금액: ', 'dashboard.payNow': '지금 결제',
    'dashboard.greeting': 'Hi!{{name}}', 'dashboard.mySubscription': '내 구독', 'dashboard.noSubscription': '구독 없음·Free', 'dashboard.expires': '만료일', 'dashboard.permanent': '영구', 'dashboard.trafficReset': '트래픽 초기화', 'dashboard.resetByPlan': '결제 주기마다 초기화',     'dashboard.noReset': '초기화 불필요', 'dashboard.remaining': '사용 가능 트래픽', 'dashboard.accountBalance': '계정 잔액', 'dashboard.commissionBalance': '커미션 잔액',
    'dashboard.recommended': '추천 요금제', 'dashboard.popular': '인기', 'dashboard.buyNow': '지금 구매', 'dashboard.recommendedFixed': '월 트래픽: 100G / 기기 제한: 2대', 'dashboard.monthlyTraffic': '월 트래픽: {{traffic}} / 대역폭: {{bandwidth}}', 'dashboard.deviceLimit': '기기: {{devices}} / 기간: {{period}}', 'dashboard.bandwidthUnlimited': '속도 제한 없음', 'dashboard.devicesUnlimited': '무제한', 'dashboard.devicesCount': '{{count}}대', 'dashboard.periodPermanent': '영구', 'dashboard.periodMonthly': '월별 초기화', 'dashboard.importLaunched': '{{name}} 실행 중', 'dashboard.importTo': '{{name}}로 가져오기',
    'dashboard.latestNotice': '최신 공지', 'dashboard.waitingUpdate': '업데이트 대기 중', 'dashboard.noNotice': '공지 없음', 'dashboard.noNoticeDesc': '공식 공지는 게시 즉시 여기에 표시됩니다.', 'dashboard.community': 'Telegram 그룹', 'dashboard.support': 'Telegram 고객지원', 'dashboard.download': '다운로드', 'dashboard.tutorial': '안내 보기', 'dashboard.downloadApp': '지금 APP 다운로드', 'dashboard.moreDevices': '더 많은 기기', 'dashboard.lessDevices': '접기',
    'dashboard.subscriptionUrl': '타사 클라이언트 구독 링크', 'dashboard.urlUnavailable': '구독 링크를 사용할 수 없습니다', 'dashboard.urlCopied': '구독 링크가 복사되었습니다', 'dashboard.copyFailed': '복사에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'dashboard.quickImport': '빠른 가져오기', 'dashboard.openImport': '클라이언트 가져오기 센터 열기', 'dashboard.importUnavailable': '빠른 가져오기를 사용할 수 없습니다', 'dashboard.qrAlt': '구독 QR 코드', 'dashboard.qrHelp': 'QR 코드를 스캔하여 가져오기', 'dashboard.qrUnavailable': '구독 QR 코드를 사용할 수 없습니다',
    'dashboard.trafficStats': '구독 트래픽 통계', 'dashboard.usedAndRemaining': '사용 및 남은 트래픽', 'dashboard.used': '사용 트래픽', 'dashboard.total': '전체 트래픽', 'dashboard.goSubscription': '구독 센터로 이동 →',
    'period.month': '월간', 'period.quarter': '분기', 'period.halfYear': '반년', 'period.year': '연간', 'period.twoYears': '2년', 'period.threeYears': '3년', 'period.onetime': '일회성', 'period.reset': '트래픽 초기화',
    'client.android': 'Android 설치 패키지', 'client.harmony': 'HarmonyOS 설치 패키지', 'client.desktop': '데스크톱 설치 프로그램', 'client.appStore': 'App Store에서 설치', 'client.appleSilicon': 'Apple Silicon 칩', 'client.intel': 'Intel 칩',
    'traffic.title': '트래픽 통계', 'traffic.used': '사용 트래픽', 'traffic.total': '전체 트래픽: ', 'traffic.remaining': '남은 트래픽: ', 'traffic.autoReset': '요금제 트래픽은 결제 주기마다 자동으로 초기화됩니다.', 'traffic.permanent': '영구 트래픽은 모두 사용할 때까지 유지됩니다.',
    'traffic.records': '트래픽 기록', 'traffic.recordsDesc': '날짜별 업로드, 다운로드 및 배율 상세 정보', 'traffic.refresh': '새로고침', 'traffic.date': '날짜', 'traffic.upload': '업로드', 'traffic.download': '다운로드', 'traffic.sum': '전체 트래픽', 'traffic.loading': '트래픽 기록을 불러오는 중...', 'traffic.collapse': '상세 정보 접기', 'traffic.expand': '상세 정보 펼치기', 'traffic.rate': '배율', 'traffic.noRecords': '트래픽 기록이 없습니다',
    'plans.periodic': '정기 요금제', 'plans.permanent': '영구 요금제', 'plans.monthlyReset': '매월 초기화', 'plans.untilUsed': '모두 사용할 때까지', 'plans.onetime': '일회성 요금제', 'plans.recurring': '정기 구독', 'plans.traffic': '요금제 트래픽: ', 'plans.swipe': '', 'plans.features': '요금제 내용', 'plans.period': '결제 주기', 'plans.payment': '결제 방식', 'plans.alipay': 'Alipay', 'plans.coupon': '쿠폰', 'plans.couponPlaceholder': '👋 쿠폰이 있다면 입력해 주세요. 없으면 비워 두세요.', 'plans.validating': '확인 중...', 'plans.validateCoupon': '쿠폰 확인', 'plans.invoice': '결제 내역', 'plans.name': '요금제 이름', 'plans.original': '정가', 'plans.payable': '결제 금액', 'plans.creating': '주문 생성 중...', 'plans.secure': '안전 결제',
    'plans.featureTrafficPermanent': '트래픽: {{traffic}}GB 제공, 모두 사용할 때까지 영구 유효', 'plans.featureTrafficPeriodic': '트래픽: {{traffic}}GB 제공, 매월 초기화', 'plans.featureTrafficFlagship': '트래픽: 매월 무제한, 합리적으로 사용해 주세요', 'plans.featureDeviceUnlimited': '기기: 동시 접속 기기 수 무제한', 'plans.featureDeviceLimited': '기기: 최대 {{count}}대 동시 접속', 'plans.featureBandwidth': '대역폭: 10G 피크, 4K 즉시 재생, 속도 제한 없음', 'plans.featureBandwidthPermanent': '대역폭: 10G 피크, 4K 즉시 재생, 속도 제한 없음', 'plans.featureBandwidthPeriodic': '대역폭: 10G 피크, 4K 즉시 재생, 속도 제한 없음', 'plans.featureRate': '보안: 기록 없음, 광고 없음, 추적 없음', 'plans.featureUnlock': '지원: ChatGPT, TikTok, Netflix 등 서비스', 'plans.featureFor': '추천 대상: 게임/엔터테인먼트, 해외 전자상거래, 뉴미디어 운영...', 'plans.featureDefault': '게임/엔터테인먼트, 해외 전자상거래, 뉴미디어 운영...',
    'plans.pending': '결제 대기 주문', 'plans.pendingDesc': '결제 대기 중인 주문이 있습니다. 먼저 결제하거나 주문을 취소해 주세요.', 'plans.orderedAt': '주문 시간: ', 'plans.paying': '결제 중...', 'plans.cancelling': '취소 중...', 'plans.cancel': '주문 취소',
    'theme.light': '라이트 모드로 전환', 'theme.dark': '다크 모드로 전환',
    'tickets.hero': '문제가 있으신가요? 지원 티켓을 제출하세요', 'tickets.heroDesc': '지원팀이 빠르게 답변해 드립니다. 티켓 상세에서 계속 문의할 수 있습니다.', 'tickets.new': '새 티켓', 'tickets.subject': '제목', 'tickets.level': '우선순위', 'tickets.status': '상태', 'tickets.createdAt': '생성 시간', 'tickets.updatedAt': '업데이트 시간', 'tickets.actions': '작업', 'tickets.loading': '티켓을 불러오는 중...', 'tickets.view': '보기', 'tickets.close': '닫기', 'tickets.empty': '티켓 기록이 없습니다',
    'tickets.low': '낮음', 'tickets.medium': '보통', 'tickets.high': '높음', 'tickets.closed': '닫힘', 'tickets.replied': '답변 완료', 'tickets.waiting': '답변 대기', 'tickets.detail': '티켓 상세', 'tickets.loadingChat': '티켓 대화를 불러오는 중...', 'tickets.chatLoading': '대화를 불러오는 중...', 'tickets.me': '나', 'tickets.admin': '관리자', 'tickets.replyPlaceholder': '티켓 답변을 입력하세요', 'tickets.waitAdminHint': '고객 지원 답변 후 다시 메시지를 보낼 수 있습니다', 'tickets.sending': '전송 중...', 'tickets.send': '전송', 'tickets.newDesc': '문제 내용을 입력해 주세요. 빠르게 처리하겠습니다.', 'tickets.content': '내용', 'tickets.cancel': '취소', 'tickets.submitting': '제출 중...', 'tickets.submit': '티켓 제출',
    'settings.wallet': '내 지갑', 'settings.walletDesc': '사용 가능한 잔액과 커미션 잔액을 포함합니다', 'settings.balance': '계정 잔액', 'settings.commission': '커미션 잔액', 'settings.deposit': '충전', 'settings.transfer': '이체', 'settings.withdraw': '출금', 'settings.resetPassword': '비밀번호 재설정', 'settings.oldPassword': '현재 로그인 비밀번호를 입력하세요', 'settings.newPassword': '새 로그인 비밀번호를 입력하세요', 'settings.confirmPassword': '새 로그인 비밀번호를 다시 입력하세요', 'settings.resetting': '재설정 중...', 'settings.mySubscription': '내 구독', 'settings.trafficBalance': '트래픽 잔액: ', 'settings.subscriptionCenter': '구독 센터', 'settings.resetSubscription': '구독 재설정', 'settings.emailReminder': '이메일 알림', 'settings.expireReminder': '만료 이메일 알림', 'settings.trafficReminder': '트래픽 이메일 알림', 'settings.enabled': '활성화', 'settings.disabled': '비활성화', 'settings.saveReminder': '알림 설정 저장', 'settings.resetTitle': '구독 정보를 재설정할까요?', 'settings.resetDesc': '재설정하면 기존 구독이 만료됩니다. 모든 클라이언트에서 다시 가져와야 합니다.', 'settings.confirmReset': '재설정 확인',
    'common.user': '사용자', 'toast.ticketSubmitted': '티켓이 제출되었습니다', 'toast.ticketSubmitFailed': '티켓 제출에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'toast.ticketClosed': '티켓이 닫혔습니다', 'toast.ticketCloseFailed': '티켓을 닫지 못했습니다. 잠시 후 다시 시도해 주세요.', 'toast.replySent': '답변을 전송했습니다', 'toast.replyFailed': '답변 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'toast.ticketRequired': '티켓 제목과 내용을 입력해 주세요', 'toast.passwordChanged': '비밀번호가 변경되었습니다', 'toast.passwordFailed': '비밀번호 변경에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'toast.reminderSaved': '알림 설정이 저장되었습니다', 'toast.reminderFailed': '알림 설정 저장에 실패했습니다', 'toast.subscriptionReset': '구독 정보가 재설정되었습니다. 다시 가져와 주세요.', 'toast.subscriptionResetFailed': '구독 정보 재설정에 실패했습니다', 'toast.passwordShort': '비밀번호는 8자 이상이어야 합니다', 'toast.passwordMismatch': '새 비밀번호가 일치하지 않습니다',
    'invite.title': '초대 커미션', 'invite.current': '현재 커미션 잔액', 'invite.count': '초대 수', 'invite.rate': '커미션 비율', 'invite.pending': '확인 중인 커미션', 'invite.total': '누적 커미션', 'invite.manage': '초대 코드 관리', 'invite.generating': '생성 중...', 'invite.generate': '초대 코드 생성', 'invite.code': '초대 코드: ', 'invite.empty': '초대 코드가 없습니다. 오른쪽 위에서 생성해 주세요.', 'invite.share': '초대 링크를 복사하여 공유하세요. 링크를 통해 가입하면 커미션을 받을 수 있습니다.', 'invite.records': '커미션 기록', 'invite.createdAt': '생성 시간', 'invite.orderAmount': '주문 금액', 'invite.commission': '커미션', 'invite.noRecords': '커미션 기록이 없습니다', 'invite.withdrawTitle': '커미션 출금', 'invite.withdrawDesc': '출금 채널과 수령 계정을 입력하세요.', 'invite.account': '수령 계정을 입력하세요', 'invite.submitWithdraw': '출금 신청', 'invite.transferTitle': '커미션을 계정 잔액으로 이체', 'invite.transferDesc': '이체할 커미션 금액을 입력하세요.', 'invite.amount': '이체 금액을 입력하세요', 'invite.confirmTransfer': '이체 확인',
    'orders.center': '주문 센터', 'orders.status': '주문 상태', 'orders.count': '전체 주문', 'orders.pending': '결제 대기', 'orders.completed': '완료', 'orders.cancelled': '취소됨', 'orders.totalAmount': '누적 금액', 'orders.list': '주문 목록', 'orders.listDesc': '주문 상태와 금액을 확인하세요.', 'orders.all': '전체', 'orders.createdAt': '생성 시간: ', 'orders.detail': '주문 상세', 'orders.detailDesc': '주문 정보와 현재 가능한 작업을 확인하세요.', 'orders.polling': '10초마다 상태 자동 확인', 'orders.updating': '주문 상태를 업데이트하는 중입니다.', 'orders.traffic': '상품 트래픽', 'orders.statusDesc': '주문 상태 설명', 'orders.summary': '주문 요약', 'orders.price': '상품 가격', 'orders.balance': '잔액 결제', 'orders.discount': '할인 금액', 'orders.fee': '결제 수수료', 'orders.total': '합계', 'orders.continue': '결제 계속하기', 'orders.refresh': '상세 새로고침', 'orders.statusPending': '주문이 생성되어 결제를 기다리는 중입니다', 'orders.statusProcessing': '결제가 완료되어 활성화 처리 중입니다', 'orders.statusCancelled': '주문이 취소되어 결제할 수 없습니다', 'orders.statusCompleted': '주문이 완료되고 활성화되었습니다', 'orders.statusOffset': '주문 상계 처리가 완료되었습니다',
  },
}

export function useTranslation() {
  const locale = useLocale()

  function t(key: TranslationKey, variables?: Record<string, string | number>) {
    const localeTemplate = dictionaries[locale][key]
    const template = locale !== 'zh-CN' && locale !== 'zh-TW' && localeTemplate === zhCN[key]
      ? dictionaries['en-US'][key]
      : localeTemplate
    return Object.entries(variables ?? {}).reduce(
      (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
      template,
    )
  }

  return { locale, t }
}

export function useLocalizedText() {
  useLocale()
  return (zh: string, _en?: string, _ko?: string) => zh
}
