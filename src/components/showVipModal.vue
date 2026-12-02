<template>
  <teleport to="#teleport">
    <div class="showVipModal" @click.self="closeModal">
      <div class="showVipModalContent">
        <div class="showVipModalInner">
          <img class="closeBtn" src="@/assets/close.svg" @click="closeModal" />
          <div class="title">{{ t('vip.title') }}</div>
          <div v-if="checkStatus === 'checking'" class="checkingState">
            <div class="spinner"></div>
            <div class="checkingText">{{ t('vip.checking') }}</div>
          </div>
          <div v-else-if="checkStatus === 'unpaid'" class="unpaidState">
            <div class="unpaidIcon"></div>
            <div class="unpaidText">{{ t('vip.unpaid') }}</div>
            <button class="retryButton" @click="checkPaymentStatus">{{ t('vip.retry') }}</button>
            <button class="cancelButton" @click="closeModal">{{ t('vip.cancel') }}</button>
          </div>
          <div v-else>
            <div class="vipSection">
              <div class="sectionTitle">{{ t('vip.benefits') }}</div>
              <div>
                <vip-benefits />
              </div>
            </div>
            <div class="vipSection">
              <div class="sectionTitle">
                <span>{{ t('vip.choosePlan') }}</span>
                <span class="desc">{{ t('vip.priceLocked') }}</span>
              </div>
              <div class="vipList">
                <div class="vipItem" :class="{ active: selectedVip === item.id, recommend: item.recommend }"
                  v-for="item in vipPrices" :key="item.id" @click="selectedVip = item.id">
                  <div class="recommendTag" v-if="item.recommend">{{ t('vip.recommend') }}</div>
                  <div class="vipBadge">{{ tPlanTitle(item) }}</div>
                  <div class="vipPrice">
                    <span class="currency">¥</span>
                    <span class="amount">{{ item.price }}</span>
                    <span class="unit">/{{ tPriceUnit(item.id, item.priceUnit) }}</span>
                  </div>
                  <div class="vipDesc">{{ t('vip.daysBenefits') }}<span class="number">{{ item.date }}</span>{{
                    t('vip.daysBenefits2') }}</div>
                  <div class="vipGiveMoney">
                    <img src="money.png" />
                    <div>{{ t('vip.includes') }}<span class="number">{{ item.giveMoney }}</span>{{ t('vip.credits') }}
                    </div>
                  </div>
                  <div class="checkMark" v-if="selectedVip === item.id">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <!-- <div v-if="item.id === 'monthly'" class="double11-monthly-bonus">
                    <div class="bonus-tag">摄影棚 · 双十一特别活动</div>
                    <div class="bonus-title">购买1个月 Pro，额外赠送1个月</div>
                    <div class="bonus-note">活动截止 2026.11.30</div>
                  </div> -->
                </div>
              </div>
            </div>
            <div class="paySection">
              <div class="sectionTitle">{{ t('vip.payMethod') }}</div>
              <div class="payList">
                <div class="payItem" :class="{ active: selectedPay === 'alipay' }" @click="handlePay('alipay')">
                  <div class="payIcon">
                    <img src="https://gw.alipayobjects.com/mdn/rms_9e4c39/afts/img/A*Qys_QIJfGPgAAAAAAAAAAAAAARQnAQ"
                      alt="支付宝" />
                  </div>
                </div>
                <div class="payItem" :class="{ active: selectedPay === 'wechat' }" @click="handlePay('wechat')">
                  <div class="payIcon">
                    <img src="https://res.wx.qq.com/a/wx_fed/assets/res/OTE0YTAw.png" alt="微信支付" />
                  </div>
                  <div class="payName">{{ t('vip.payName.wechat') }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 微信扫码支付弹窗 -->
          <div v-if="wechatQrVisible" class="wechatQrOverlay" @click.self="stopPollingAndHideQr">
            <div class="wechatQrPanel">
              <img class="wechatQrClose" src="@/assets/close.svg" @click="stopPollingAndHideQr" />
              <div class="wechatQrTitle">{{ t('vip.wechatPay.title') }}</div>
              <div class="wechatQrBox">
                <img :src="wechatQrUrl" alt="微信支付二维码" />
              </div>
              <div class="wechatQrTip">{{ t('vip.wechatPay.tip') }}</div>
              <div v-if="wechatPolling" class="wechatQrPolling">
                <div class="spinner small"></div>
                <span>{{ t('vip.wechatPay.polling') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>
<script setup lang="ts">
import { Store } from '@/store';
import message from '@/utils/message';
import request from '@/utils/request';
import { onMounted, onUnmounted, ref } from 'vue'
import { useStore } from 'vuex';
import VipBenefits from './VipBenefits.vue';
import { t, lang } from '@/i18n';

/** Keyword-based fallback map used when id-based lookup misses */
const TITLE_FALLBACK_MAP: Record<string, string> = {
  '月': 'Monthly',
  '年': 'Annual',
}
const UNIT_FALLBACK_MAP: Record<string, string> = {
  '月': 'mo',
  '年': 'yr',
}
function keywordFallback(source: string, map: Record<string, string>) {
  for (const key in map) {
    if (source.includes(key)) return map[key]
  }
  return source
}

/** Translate a backend-down vip plan badge by id, then by title keyword, fallback to original */
function tPlanTitle(item: { id: string; title: string }) {
  const key = 'vip.planTitle.' + item.id
  const translated = t(key)
  if (translated !== key) return translated
  if (lang.value !== 'zh') {
    const fallback = keywordFallback(item.title, TITLE_FALLBACK_MAP)
    if (fallback !== item.title) return fallback
  }
  return item.title
}

/** Translate a backend-down price unit by id, then by unit keyword, fallback to original */
function tPriceUnit(id: string, unit: string) {
  const key = 'vip.priceUnit.' + id
  const translated = t(key)
  if (translated !== key) return translated
  if (lang.value !== 'zh') {
    const fallback = keywordFallback(unit, UNIT_FALLBACK_MAP)
    if (fallback !== unit) return fallback
  }
  return unit
}

const store = useStore<Store>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'paySuccess'): void
}>()

const vipPrices = ref<Array<{
  id: string,
  title: string,
  date: number,
  price: number,
  giveMoney: number,
  priceUnit: string,
  recommend?: true,
}>>([])

onMounted(async () => {
  request.get('https://api.studying1v1.com/video/vipTypeList').then(res => {
    if (res.data) {
      vipPrices.value = res.data;
      console.log('sssssss', vipPrices)
      let isFindRecommend = false;
      res.data.forEach((item: any) => {
        if (item.recommend) {
          selectedVip.value = item.id
          isFindRecommend = true;
        }
      })
      if (!isFindRecommend) {
        selectedVip.value = Object.keys(res.data)[0];
      }
    }
  })
})

const selectedVip = ref<string>('yearly')
const selectedPay = ref<'alipay' | 'wechat'>('alipay')
const orderId = ref<number | null>(null)
const checkStatus = ref<'idle' | 'checking' | 'unpaid'>('idle')

// 微信扫码支付相关
const wechatQrUrl = ref<string>('')
const wechatQrVisible = ref<boolean>(false)
const wechatPolling = ref<boolean>(false)
let pollingTimer: ReturnType<typeof setInterval> | null = null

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

onUnmounted(() => {
  stopPolling()
  window.removeEventListener('focus', handleFocus)
})

const closeModal = () => {
  stopPolling()
  wechatQrVisible.value = false
  emit('close')
}

const stopPollingAndHideQr = () => {
  stopPolling()
  wechatQrVisible.value = false
}

const handleFocus = async () => {
  if (orderId.value) {
    checkPaymentStatus()
  }
}

const checkPaymentStatus = async () => {
  if (!orderId.value) return
  // 轮询期间不碰 checkStatus，避免模板条件重渲染导致弹窗抖动
  const isPolling = !!pollingTimer
  if (!isPolling) checkStatus.value = 'checking'

  try {
    const checkApi = selectedPay.value === 'wechat'
      ? '/video/wechatPay/checkIsPay'
      : '/video/alipay/checkIsPay'
    const { data } = await request.get(checkApi, {
      params: {
        out_trade_no: orderId.value
      }
    })
    console.log('checkVipPaymentStatus data', data)

    if (data && data.status && data.isPay) {
      message.success(t('vip.paySuccess'))
      stopPolling()
      wechatQrVisible.value = false
      emit('paySuccess')
    } else {
      if (!isPolling) checkStatus.value = 'unpaid'
    }
  } catch (error: any) {
    console.error('checkVipPaymentStatus error', error)
    if (!isPolling) checkStatus.value = 'unpaid'
  }
}

const handlePay = async (payType: 'alipay' | 'wechat') => {
  selectedPay.value = payType
  const userInfo = store.state.main.userInfo
  if (!userInfo || !userInfo.id) {
    closeModal();
    window.showLoginDialog();
    return
  }

  if (payType === 'alipay') {
    const res = await request.get('https://api.studying1v1.com/video/alipay/createVipOrder?uid=' + userInfo.id + '&vipType=' + selectedVip.value)
    if (res.data) {
      orderId.value = res.data as number;
      console.log('vip orderId', orderId.value)
      window.open('https://api.studying1v1.com/video/alipay/pay?orderId=' + orderId.value, '_blank')
      checkStatus.value = 'checking'
    }
  } else if (payType === 'wechat') {
    const { data: res } = await request.get('https://api.studying1v1.com/video/wechatPay/codeUrl?uid=' + userInfo.id + '&vipType=' + selectedVip.value)
    console.log('vip wechat res', res)
    if (res && res.status && res.code_url) {
      orderId.value = res.order_id
      wechatQrUrl.value = buildQrImgUrl(res.code_url)
      wechatQrVisible.value = true
      checkStatus.value = 'checking'
      startPolling(checkPaymentStatus)
    }
  }
}

window.addEventListener('focus', handleFocus)
</script>
<style scoped lang="less">
.showVipModal {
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

  .showVipModalContent {
    max-height: 100vh;
    overflow: auto;
    scrollbar-width: none;
    /* Firefox */
    -ms-overflow-style: none;
    /* IE and Edge */

    &::-webkit-scrollbar {
      display: none;
      /* Chrome, Safari and Opera */
    }
  }

  .showVipModalInner {
    width: 700px;
    background: white;
    border-radius: 12px;
    padding: 24px;
    position: relative;
    margin-top: 20px;
    margin-bottom: 20px;

    .closeBtn {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 18px;
      height: 18px;
      cursor: pointer;
      opacity: 0.6;
      padding: 6px;
      transition: opacity 0.2s;

      &:hover {
        opacity: 1;
      }
    }

    .title {
      font-size: 20px;
      font-weight: bold;
      text-align: center;
      margin-bottom: 24px;
      background: linear-gradient(135deg, #e6c06b 0%, #d4a74a 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .sectionTitle {
      font-size: 16px;
      color: #666;
      margin-bottom: 12px;

      .desc {
        margin-left: 12px;
        color: #666;
        font-size: 14px;
      }
    }

    .vipSection {
      margin-bottom: 24px;

      .vipList {
        display: flex;
        gap: 12px;

        .vipItem {
          flex: 1;
          padding: 16px 12px;
          border: 2px solid #eee;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          background: #fafafa;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;

          &.recommend {
            background: linear-gradient(135deg, #fff8e6 0%, #fff0cc 100%);
            border-color: #fff1c4;

            .recommendTag {
              position: absolute;
              top: -10px;
              right: -6px;
              background: linear-gradient(135deg, #ff9a3c 0%, #ff7e1f 100%);
              color: white;
              font-size: 10px;
              padding: 2px 8px;
              border-radius: 10px;
              font-weight: bold;
            }
          }

          .vipBadge {
            font-size: 14px;
            font-weight: bold;
            color: #999;
            margin-bottom: 8px;
          }

          .vipPrice {
            display: flex;
            align-items: baseline;
            margin-bottom: 6px;

            .currency {
              font-size: 14px;
              color: #e63946;
              font-weight: bold;
            }

            .amount {
              font-size: 32px;
              color: #e63946;
              font-weight: bold;
              line-height: 1;
            }

            .unit {
              font-size: 12px;
              color: #999;
              margin-left: 2px;
            }
          }

          .vipDesc {
            font-size: 14px;
            color: #666;
            margin-bottom: 4px;

            .number {
              font-size: 16px;
              color: #e63946;
              margin: 0 4px;
              font-weight: bold;
            }
          }

          .vipGiveMoney {
            font-size: 14px;
            color: #666;
            display: flex;
            align-items: center;
            margin-top: 6px;

            >img {
              margin-right: 4px;
              width: 18px;
            }

            .number {
              font-size: 16px;
              color: #e63946;
              margin: 0 4px;
              font-weight: bold;
            }
          }

          .vipSave {
            font-size: 10px;
            color: #ff7e1f;
            background: #fff0e6;
            padding: 2px 6px;
            border-radius: 4px;
            margin-top: 4px;
          }

          .double11-monthly-bonus {
            margin-top: 10px;
            padding: 11px 12px;
            width: 100%;
            box-sizing: border-box;
            border: 1px solid #e8e4ff;
            border-radius: 8px;
            text-align: left;
            background: linear-gradient(180deg, #f6f4ff 0%, #faf9ff 100%);

            .bonus-tag {
              font-size: 10px;
              color: #5b5bd6;
              font-weight: 600;
              margin-bottom: 4px;
            }

            .bonus-title {
              font-size: 12px;
              color: #222;
              font-weight: 700;
              line-height: 1.5;
              margin-bottom: 3px;
            }

            .bonus-note {
              font-size: 10px;
              color: #888;
            }
          }

          .checkMark {
            position: absolute;
            top: 6px;
            left: 6px;
            width: 20px;
            height: 20px;
            color: #1677ff;
          }

          &:hover {
            border-color: #e6c06b;
            transform: translateY(-2px);
          }

          &.active {
            border-color: #d4a74a;
            background: linear-gradient(135deg, #fff8e6 0%, #ffecc0 100%);
            box-shadow: 0 4px 12px rgba(212, 167, 74, 0.2);

            .vipBadge {
              color: #d4a74a;
            }
          }
        }
      }
    }

    .paySection {
      margin-bottom: 8px;

      .payList {
        display: flex;
        flex-direction: row;
        gap: 8px;

        .payItem {
          display: flex;
          align-items: center;
          padding: 14px 16px;
          border: 2px solid #eee;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            border-color: #1677ff;
          }

          &.active {
            // border-color: #1677ff;
            // background-color: #e6f4ff;
          }

          .payIcon {
            height: 36px;
            border-radius: 8px;
            margin-right: 12px;

            >img {
              height: 36px;
              object-fit: cover;
            }
          }

          .payName {
            flex: 1;
            font-size: 20px;
            color: #333;
            font-weight: 500;
          }
        }
      }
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
        border-top-color: #1677ff;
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
        background: linear-gradient(135deg, #1677ff 0%, #4096ff 100%);
        color: white;
        font-size: 16px;
        font-weight: bold;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        margin-bottom: 12px;
        transition: all 0.2s;

        &:hover {
          opacity: 0.9;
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
  }

  .wechatQrOverlay {
    // position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.92);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;

    .wechatQrPanel {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px 28px;

      .wechatQrClose {
        position: absolute;
        top: 0;
        right: 0;
        width: 18px;
        height: 18px;
        cursor: pointer;
        opacity: 0.6;
        padding: 6px;
        transition: opacity 0.2s;

        &:hover {
          opacity: 1;
        }
      }

      .wechatQrTitle {
        font-size: 18px;
        font-weight: bold;
        color: #333;
        margin-bottom: 16px;
      }

      .wechatQrBox {
        width: 220px;
        height: 220px;
        padding: 8px;
        background: #fff;
        border: 1px solid #eee;
        border-radius: 8px;

        img {
          width: 100%;
          height: 100%;
          display: block;
        }
      }

      .wechatQrTip {
        margin-top: 16px;
        font-size: 14px;
        color: #666;
      }

      .wechatQrPolling {
        margin-top: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: #999;

        .spinner.small {
          width: 14px;
          height: 14px;
          border-width: 2px;
          border-top-color: #07c160;
        }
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
