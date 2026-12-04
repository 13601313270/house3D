<template>
  <teleport to="#teleport">
    <div class="showPayModal" @click.self="closeModal">
      <div class="showPayModalInner">
        <!-- 新用户优惠推荐弹窗 -->
        <div v-if="recommendVipVisible" class="recommendVipPanel">
          <div class="recommendVipClose" @click="recommendSkipPay">×</div>
          <div class="recommendVipBadge">{{ t('pay.recommendVip.badge') }}</div>
          <div class="recommendVipTitle">{{ t('pay.recommendVip.title') }}</div>
          <div class="recommendVipDesc">{{ t('pay.recommendVip.desc', recommendVipData?.giveMoney ?? 100, recommendVipData?.price ?? 9.9) }}</div>

          <div class="recommendVipCards">
            <div class="recommendVipCard normal">
              <div class="cardLabel">{{ t('pay.recommendVip.normalLabel') }}</div>
              <div class="cardPrice">¥{{ selectedAmount }}</div>
              <div class="cardCredits">{{ selectedAmount * 10 }} {{ t('pay.credits') }}</div>
            </div>
            <div class="recommendVipCard pro">
              <div class="cardLabelPro">{{ t('pay.recommendVip.proLabel') }}</div>
              <div class="cardPrice">¥{{ recommendVipData?.price ?? 9.9 }}</div>
              <div class="cardCredits">{{ recommendVipData?.giveMoney ?? 100 }} {{ t('pay.credits') }} · {{ t('pay.recommendVip.proTag') }}</div>
            </div>
          </div>

          <button class="recommendVipBtn" @click="recommendOpenVip">
            {{ t('pay.recommendVip.cta', recommendVipData?.price ?? 9.9) }}
          </button>
          <div class="recommendVipSkip" @click="recommendSkipPay">{{ t('pay.recommendVip.skip', selectedAmount * 10) }}</div>
          <div class="recommendVipFooter">{{ t('pay.recommendVip.footer') }}</div>
        </div>

        <template v-else>
          <div class="header">
            <div class="headerTexts">
              <div class="title">{{ t('pay.title') }}</div>
              <div class="subtitle">{{ t('pay.subtitle') }}</div>
            </div>
            <button class="closeBtn" @click="closeModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div v-if="wechatQrVisible" class="wechatQrOverlay" @click.self="stopPollingAndHideQr">
            <div class="wechatQrPanel">
              <div class="wechatQrClose" @click="stopPollingAndHideQr">×</div>
              <div class="wechatQrTitle">{{ t('pay.wechatPay.title') }}</div>
              <div class="wechatQrBox">
                <img :src="wechatQrUrl" alt="微信支付二维码" />
              </div>
              <div class="wechatQrTip">{{ t('pay.wechatPay.tip') }}</div>
              <div v-if="wechatPolling" class="wechatQrPolling">
                <div class="spinner small"></div>
                <span>{{ t('pay.wechatPay.polling') }}</span>
              </div>
            </div>
          </div>
          <div v-else-if="checkStatus === 'checking'" class="checkingState">
            <div class="spinner"></div>
            <div class="checkingText">{{ t('pay.checking') }}</div>
          </div>
          <div v-else-if="checkStatus === 'unpaid'" class="unpaidState">
            <div class="unpaidIcon"></div>
            <div class="unpaidText">{{ t('pay.unpaid') }}</div>
            <button class="retryButton" @click="checkPaymentStatus">{{ t('pay.retry') }}</button>
            <button class="cancelButton" @click="closeModal">{{ t('pay.cancel') }}</button>
          </div>
          <div v-else>
            <div class="currentRow">
              <span class="currentLabel">{{ t('pay.currentCredits') }}</span>
              <span class="currentValue">{{ currentCredits }}</span>
            </div>

            <div class="amountList">
              <div v-for="opt in options" :key="opt.amount" class="amountItem"
                :class="{ active: selectedAmount === opt.amount }" @click="selectedAmount = opt.amount">
                <div class="radio" :class="{ checked: selectedAmount === opt.amount }">
                  <div v-if="selectedAmount === opt.amount" class="radioDot"></div>
                </div>
                <div class="itemLeft">
                  <span class="itemCredits">{{ opt.credits.toLocaleString() }}{{ t('pay.credits') }}</span>
                  <span v-if="opt.recommend" class="recommendTag">{{ t('pay.recommend') }}</span>
                </div>
                <div class="itemPrice">¥{{ opt.amount }}</div>
              </div>
            </div>

            <div class="previewRow">
              <div class="previewLine">
                <span class="previewLabel">{{ t('pay.afterPurchase') }}</span>
                <span class="previewValue plus">+{{ purchaseCredits.toLocaleString() }} {{ t('pay.credits') }}</span>
              </div>
              <div class="previewLine">
                <span class="previewLabel">{{ t('pay.balance') }}</span>
                <span class="previewValue">{{ finalCredits.toLocaleString() }} {{ t('pay.credits') }}</span>
              </div>
            </div>

            <div class="paySection">
              <div class="sectionTitle">{{ t('pay.payMethod') }}</div>
              <div class="payList">
                <div class="payItem" :class="{ active: selectedPay === 'alipay' }" @click="selectedPay = 'alipay'">
                  <div class="payIcon">
                    <img src="https://gw.alipayobjects.com/mdn/rms_9e4c39/afts/img/A*Qys_QIJfGPgAAAAAAAAAAAAAARQnAQ"
                      alt="支付宝" />
                  </div>
                </div>
                <div class="payItem" :class="{ active: selectedPay === 'wechat' }" @click="selectedPay = 'wechat'">
                  <div class="payIcon">
                    <img src="https://res.wx.qq.com/a/wx_fed/assets/res/OTE0YTAw.png" alt="微信支付" />
                  </div>
                  <div class="payName">{{ t('pay.payName.wechat') }}</div>
                </div>
              </div>
            </div>

            <button class="buyButton" @click="handlePay()">
              {{ t('pay.buyNow') }} · ¥{{ selectedAmount }}
            </button>
            <div class="footer">{{ t('pay.footer') }}</div>
          </div>
        </template>
      </div>
    </div>
  </teleport>
</template>
<script setup lang="ts">
import { Store } from '@/store';
import message from '@/utils/message';
import request from '@/utils/request';
import { computed, onUnmounted, ref } from 'vue'
import { useStore } from 'vuex';
import { t } from '@/i18n';

const store = useStore<Store>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'paySuccess'): void
}>()

interface Option {
  amount: number
  credits: number
  recommend?: boolean
}

const options: Option[] = [
  { amount: 10, credits: 100 },
  { amount: 50, credits: 500 },
  { amount: 100, credits: 1000, recommend: true },
]

const selectedAmount = ref(100)
const selectedPay = ref<'alipay' | 'wechat'>('alipay')
const orderId = ref<number | null>(null)
const checkStatus = ref<'idle' | 'checking' | 'unpaid'>('idle')

// 微信扫码支付相关
const wechatQrUrl = ref<string>('')
const wechatQrVisible = ref<boolean>(false)
const wechatPolling = ref<boolean>(false)
let pollingTimer: ReturnType<typeof setInterval> | null = null

// 推荐优惠弹窗
interface VipType {
  id: number
  price: number
  giveMoney: number
  name?: string
  dayNum?: number
}
const recommendVipVisible = ref(false)
const recommendVipData = ref<VipType | null>(null)
const recommendSkipPay = async () => {
  recommendVipVisible.value = false
  await doCreditsPay()
}
const recommendOpenVip = async () => {
  const vipData = recommendVipData.value
  if (!vipData) return
  recommendVipVisible.value = false

  const userInfo = store.state.main.userInfo as any
  if (!userInfo || !userInfo.id) {
    message.error(t('pay.pleaseLogin') || '请先登录')
    return
  }

  if (selectedPay.value === 'alipay') {
    const res = await request.get('https://api.studying1v1.com/video/alipay/createVipOrder?uid=' + userInfo.id + '&vipType=' + vipData.id)
    orderId.value = res.data as number
    window.open('https://api.studying1v1.com/video/alipay/pay?orderId=' + orderId.value, '_blank')
    checkStatus.value = 'checking'
  } else {
    try {
      const { data: res } = await request.get('https://api.studying1v1.com/video/wechatPay/codeUrl?uid=' + userInfo.id + '&vipType=' + vipData.id)
      if (res && res.status && res.code_url) {
        orderId.value = res.order_id
        wechatQrUrl.value = buildQrImgUrl(res.code_url)
        wechatQrVisible.value = true
        checkStatus.value = 'checking'
        startPolling(checkPaymentStatus)
      } else {
        message.error(t('pay.wechatPay.fail') || '微信支付创建失败')
      }
    } catch (error: any) {
      console.error('vip wechat pay error', error)
      message.error(t('pay.wechatPay.fail') || '微信支付创建失败，请稍后重试')
    }
  }
}

/** 用在线 API 生成二维码图片 URL，零依赖 */
function buildQrImgUrl(data: string, size = 220) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&data=${encodeURIComponent(data)}`
}

function startPolling(checkFn: () => Promise<void>, interval = 3000) {
  stopPolling()
  wechatPolling.value = true
  pollingTimer = setInterval(checkFn, interval)
}

function stopPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
  wechatPolling.value = false
}

const stopPollingAndHideQr = () => {
  stopPolling()
  wechatQrVisible.value = false
}

const currentCredits = computed(() => {
  const ui = store.state.main.userInfo as any
  return ui?.money ?? 0
})

const purchaseCredits = computed(() => selectedAmount.value * 10)
const finalCredits = computed(() => currentCredits.value + purchaseCredits.value)

const closeModal = () => {
  stopPolling()
  wechatQrVisible.value = false
  emit('close')
}

const handleFocus = async () => {
  if (orderId.value) {
    checkPaymentStatus()
  }
}

const checkPaymentStatus = async () => {
  if (!orderId.value) return
  checkStatus.value = 'checking'

  try {
    const checkApi = selectedPay.value === 'wechat'
      ? '/video/wechatPay/checkIsPay'
      : '/video/alipay/checkIsPay'
    const { data } = await request.get(checkApi, {
      params: {
        out_trade_no: orderId.value
      }
    })

    if (data && data.status && data.isPay) {
      message.success(t('pay.success'))
      stopPolling()
      wechatQrVisible.value = false
      emit('paySuccess')
    } else {
      checkStatus.value = 'unpaid'
    }
  } catch (error: any) {
    console.error('checkPaymentStatus error', error)
    checkStatus.value = 'unpaid'
  }
}

const doCreditsPay = async () => {
  const userInfo = store.state.main.userInfo as any
  const payType = selectedPay.value

  if (payType === 'alipay') {
    const res = await request.get('https://api.studying1v1.com/video/alipay/createOrder?uid=' + userInfo.id + '&price=' + selectedAmount.value)
    orderId.value = res.data as number;
    window.open('https://api.studying1v1.com/video/alipay/pay?orderId=' + orderId.value, '_blank')
    checkStatus.value = 'checking'
  } else if (payType === 'wechat') {
    try {
      const { data: res } = await request.get('https://api.studying1v1.com/video/wechatPay/createOrder?price=' + selectedAmount.value)
      if (res && res.status && res.code_url) {
        orderId.value = res.order_id
        wechatQrUrl.value = buildQrImgUrl(res.code_url)
        wechatQrVisible.value = true
        checkStatus.value = 'checking'
        startPolling(checkPaymentStatus)
      } else {
        message.error(t('pay.wechatPay.fail') || '获取微信支付二维码失败')
      }
    } catch (error: any) {
      console.error('wechat pay error', error)
      message.error(t('pay.wechatPay.fail') || '微信支付创建失败，请稍后重试')
    }
  }
}

const handlePay = async () => {
  const userInfo = store.state.main.userInfo

  if (!userInfo || !userInfo.id) {
    message.error(t('pay.pleaseLogin') || '请先登录')
    return
  }

  // 如果是没用过新用户优惠，而且是选择的10块钱那个
  if (!userInfo.isUsedInitialDiscount && selectedAmount.value === 10) {
    const matchOption = options.find(v => v.amount === selectedAmount.value);
    if (matchOption) {
      const { data: vipTypeList } = await request.get('https://api.studying1v1.com/video/vipTypeList')
      const recommendVipType = vipTypeList.find((v: any) => {
        return v.price <= matchOption.amount && v.giveMoney >= matchOption?.credits
      })
      // 存在会员比充值更便宜的会员，提醒用户
      if (recommendVipType) {
        recommendVipData.value = recommendVipType
        recommendVipVisible.value = true
        return
      }
    }
  }

  await doCreditsPay()
}

onUnmounted(() => {
  stopPolling()
  window.removeEventListener('focus', handleFocus)
})

window.addEventListener('focus', handleFocus)
</script>
<style scoped lang="less">
.showPayModal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;

  .showPayModalInner {
    width: 420px;
    background: white;
    border-radius: 16px;
    padding: 28px;
    position: relative;

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;

      .headerTexts {
        .title {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .subtitle {
          font-size: 13px;
          color: #888;
        }
      }

      .closeBtn {
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        position: absolute;
        top: 14px;
        right: 14px;
        width: 26px;
        height: 26px;
        background: rgb(247, 247, 245);
        border: 1px solid rgb(232, 232, 229);
        border-radius: 3px;
        color: rgb(104, 107, 112);
        cursor: pointer;
        font-family: inherit;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;

        &:hover {
          background: #e8e8e8;
          color: #666;
        }
      }
    }

    .currentRow {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      background: #f7f7f8;
      border-radius: 4px;
      margin-bottom: 14px;

      .currentLabel {
        font-size: 14px;
        color: #666;
      }

      .currentValue {
        font-size: 18px;
        font-weight: 600;
        color: #1a1a1a;
      }
    }

    .amountList {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;

      .amountItem {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 11px 14px;
        background: rgb(255, 255, 255);
        border: 1px solid rgb(232, 232, 229);
        border-radius: 4px;
        cursor: pointer;
        font-family: inherit;
        transition: 0.1s;
        position: relative;

        &:hover {
          border-color: #ddd;
        }

        &.active {
          border-color: #7c5cfc;
          background: #f4f1ff;
        }

        .radio {
          width: 16px;
          height: 16px;
          margin-right: 12px;
          border-radius: 50%;
          border: 2px solid rgb(216, 216, 213);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;

          &.checked {
            border-color: #7c5cfc;

            .radioDot {
              width: 10px;
              height: 10px;
              background: #7c5cfc;
              border-radius: 50%;
            }
          }
        }

        .itemLeft {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 8px;

          .itemCredits {
            font-size: 15px;
            font-weight: 500;
            color: #333;
          }

          .recommendTag {
            font-size: 11px;
            color: #fff;
            background: #7c5cfc;
            padding: 2px 6px;
            border-radius: 4px;
            line-height: 1.4;
          }
        }

        .itemPrice {
          font-size: 15px;
          color: #666;
        }

        &.active .itemPrice {
          color: #7c5cfc;
          font-weight: 600;
        }
      }
    }

    .previewRow {
      padding: 10px 12px;
      background: rgb(247, 247, 245);
      border: 1px solid rgb(232, 232, 229);
      border-radius: 4px;
      margin-bottom: 16px;

      .previewLine {
        display: flex;
        justify-content: space-between;
        align-items: center;

        &+.previewLine {
          margin-top: 6px;
        }

        .previewLabel {
          font-size: 13px;
          color: #888;
        }

        .previewValue {
          font-size: 14px;
          font-weight: 600;
          color: #333;

          &.plus {
            // color: #7c5cfc;
          }
        }
      }
    }

    .paySection {
      margin-bottom: 16px;

      .sectionTitle {
        font-size: 13px;
        color: #666;
        margin-bottom: 10px;
      }

      .payList {
        display: flex;
        gap: 10px;
      }

      .payItem {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px;
        background: #fff;
        border: 1px solid #e8e8e5;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.15s;
        font-family: inherit;

        &:hover {
          border-color: #ddd;
        }

        &.active {
          border-color: #7c5cfc;
          background: #f4f1ff;
        }

        .payIcon {
          height: 24px;
          border-radius: 4px;
          overflow: hidden;

          >img {
            height: 24px;
            object-fit: contain;
          }
        }

        .payName {
          font-size: 14px;
          color: #333;
          font-weight: 500;
        }

        &.active .payName {
          color: #7c5cfc;
          font-weight: 600;
        }
      }
    }

    .buyButton {
      width: 100%;
      height: 40px;
      background: rgb(99, 91, 255);
      color: rgb(255, 255, 255);
      border-width: medium;
      border-style: none;
      border-color: currentcolor;
      border-image: none;
      border-radius: 4px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      opacity: 1;
      transition: opacity 0.15s;

      &:hover {
        background: #6a4ce0;
      }

      &:active {
        transform: scale(0.99);
      }
    }

    .footer {
      font-size: 10px;
      color: rgb(154, 157, 162);
      text-align: center;
      margin-top: 8px;
    }

    .checkingState {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 0;

      .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #e0e0e0;
        border-top-color: #7c5cfc;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      .checkingText {
        margin-top: 16px;
        font-size: 14px;
        color: #666;
      }
    }

    .unpaidState {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px 0;

      .unpaidIcon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
        position: relative;
        margin-bottom: 16px;

        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 32px;
          height: 32px;
          background: white;
          mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z'/%3E%3C/svg%3E");
          -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z'/%3E%3C/svg%3E");
        }
      }

      .unpaidText {
        font-size: 18px;
        font-weight: bold;
        color: #333;
        margin-bottom: 24px;
      }

      .retryButton {
        width: 100%;
        padding: 12px;
        background: #7c5cfc;
        color: white;
        font-size: 16px;
        font-weight: bold;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        margin-bottom: 12px;
        transition: all 0.2s;

        &:hover {
          background: #6a4ce0;
        }
      }

      .cancelButton {
        width: 100%;
        padding: 12px;
        background: #f5f5f5;
        color: #666;
        font-size: 16px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #e8e8e8;
        }
      }
    }

    .wechatQrOverlay {
      position: absolute;
      inset: 0;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10;

      .wechatQrPanel {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 24px 20px;

        .wechatQrClose {
          position: absolute;
          top: 0;
          right: 0;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #999;
          font-size: 22px;
          line-height: 1;
          border-radius: 4px;
          transition: all 0.15s;

          &:hover {
            color: #333;
            background: #f0f0f0;
          }
        }

        .wechatQrTitle {
          font-size: 16px;
          font-weight: bold;
          color: #333;
          margin-bottom: 14px;
        }

        .wechatQrBox {
          width: 200px;
          height: 200px;
          padding: 8px;
          background: #fff;
          border: 1px solid #e8e8e5;
          border-radius: 8px;

          img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }
        }

        .wechatQrTip {
          margin-top: 14px;
          font-size: 13px;
          color: #666;
        }

        .wechatQrPolling {
          margin-top: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #888;

          .spinner.small {
            width: 14px;
            height: 14px;
            border-width: 2px;
          }
        }
      }
    }

    .recommendVipPanel {
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 24px 28px;

      .recommendVipClose {
        position: absolute;
        top: 14px;
        right: 14px;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #999;
        font-size: 22px;
        line-height: 1;
        border-radius: 4px;
        transition: all 0.15s;

        &:hover {
          color: #333;
          background: #f0f0f0;
        }
      }

      .recommendVipBadge {
        display: inline-block;
        align-self: flex-start;
        font-size: 13px;
        font-weight: 600;
        color: #7c5cfc;
        background: #f4f1ff;
        padding: 4px 10px;
        border-radius: 4px;
        margin-bottom: 12px;
      }

      .recommendVipTitle {
        font-size: 22px;
        font-weight: 700;
        color: #1a1a1a;
        line-height: 1.3;
        margin-bottom: 10px;
      }

      .recommendVipDesc {
        font-size: 14px;
        color: #666;
        line-height: 1.6;
        margin-bottom: 20px;
      }

      .recommendVipCards {
        display: flex;
        gap: 12px;
        margin-bottom: 20px;

        .recommendVipCard {
          flex: 1;
          padding: 16px;
          border-radius: 10px;
          transition: all 0.15s;

          &.normal {
            background: #f7f7f8;
            border: 1px solid transparent;

            .cardLabel {
              font-size: 12px;
              color: #999;
              margin-bottom: 8px;
            }

            .cardPrice {
              font-size: 26px;
              font-weight: 700;
              color: #999;
              margin-bottom: 4px;
            }

            .cardCredits {
              font-size: 12px;
              color: #aaa;
            }
          }

          &.pro {
            background: #f4f1ff;
            border: 1.5px solid #7c5cfc;

            .cardLabelPro {
              font-size: 12px;
              font-weight: 600;
              color: #7c5cfc;
              margin-bottom: 8px;
            }

            .cardPrice {
              font-size: 26px;
              font-weight: 700;
              color: #7c5cfc;
              margin-bottom: 4px;
            }

            .cardCredits {
              font-size: 12px;
              color: #7c5cfc;
            }
          }
        }
      }

      .recommendVipBtn {
        width: 100%;
        height: 48px;
        background: #7c5cfc;
        color: #fff;
        border: none;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
        transition: all 0.15s;

        &:hover {
          background: #6a4ce0;
        }

        &:active {
          transform: scale(0.99);
        }
      }

      .recommendVipSkip {
        text-align: center;
        font-size: 13px;
        color: #666;
        margin-top: 14px;
        cursor: pointer;
        transition: color 0.15s;

        &:hover {
          color: #7c5cfc;
        }
      }

      .recommendVipFooter {
        text-align: center;
        font-size: 11px;
        color: #bbb;
        margin-top: 10px;
        line-height: 1.5;
      }
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
