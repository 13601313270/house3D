<template>
  <div class="map2d-app">
    <div class="headTools">
      <div class="toolbar">
        <img class="icon" src="/favicon256white.png" />
        <span class="brand-name">{{ t('app.brandName') }}</span>
        <div class="toolbar-item" @mouseleave="activeToolsIndex = -1">
          <button type="button" @mouseenter="activeToolsIndex = 0">
            {{ t('nav.file') }}
          </button>
          <div class="list" v-show="activeToolsIndex === 0">
            <div @click="saveDrawing" class="childItem">
              {{ t('file.save') }}
            </div>
            <div @click="saveDrawingLocal" class="childItem">
              {{ t('file.saveLocal') }}
            </div>
            <div @click="onlyDemos = false, showDemos = true;" class="childItem">
              {{ t('welcome.myScenes') }}
            </div>
            <div @click="loadProgramFile" class="childItem">
              {{ t('file.open') }}
            </div>
            <div @click="clearDrawing" class="childItem">
              {{ t('file.clearScene') }}
            </div>
          </div>
        </div>
        <div class="toolbar-item" @click="onlyDemos = true, showDemos = true">
          <button type="button">
            {{ t('nav.examples') }}
          </button>
        </div>
        <div class="toolbar-item" @mouseleave="activeToolsIndex = -1">
          <button type="button" @mouseenter="activeToolsIndex = 3">
            {{ t('nav.help') }}
          </button>
          <div class="list" v-show="activeToolsIndex === 3">
            <div @click="showHelpModal = true" class="childItem">
              {{ t('nav.support') }}
            </div>
          </div>
        </div>
        <div class="toolbar-item" @click="openCommunityModal">
          <button type="button">
            {{ t('nav.community') }}
          </button>
        </div>
      </div>
      <div class="editMode">
        <div>
          <div class="timeLineTitle">
            <button :class="{ active: editMode === 'scene' }" @click="setEditMode('scene')">
              {{ t('editMode.scene') }}
            </button>
            <button :class="{ active: editMode === 'animation' }" @click="setEditMode('animation')">
              {{ t('editMode.animation') }}<span
                style="margin-left: 8px;font-size: 10px;color: rgb(99, 91, 255);font-weight: bold;">NEW</span>
            </button>
          </div>
        </div>
      </div>
      <div style="flex-grow: 1;"></div>
      <div class="toolbar right">
        <div class="toolbar-item">
          <div type="button" class="lang-switch-btn" @click="toggleLang"
            :title="lang === 'zh' ? 'Switch to English' : '切换到中文'">
            {{ lang === 'zh' ? 'EN' : '中' }}
          </div>
        </div>
        <div class="toolbar-item" @mouseleave="activeToolsIndex = -1">
          <div v-if="store.state.main.userInfo">
            <div class="userInfo" @mouseenter="activeToolsIndex = 2">
              <span class="email">{{ store.state.main.userInfo.email }}</span>
              <span v-if="isVip" class="vipBadgeTop">{{ t('user.vip') }}</span>
              <div class="money">
                <span class="tip">{{ t('user.aiCreditsLabel') }}</span>
                <!-- <img src="money.png" /> -->
                <span>{{ store.state.main.userInfo.money }}</span>
              </div>
            </div>
            <div class="list user" v-show="activeToolsIndex === 2">
              <!-- 账户区 -->
              <div class="accSection">
                <div class="userIcon">{{ (store.state.main.userInfo.email || '').charAt(0).toUpperCase() }}</div>
                <div>
                  <div class="accLabel">{{ t('user.account') }}</div>
                  <div class="accEmail">{{ store.state.main.userInfo.email }}</div>
                </div>
                <div style="flex-grow: 1;"></div>
                <div class="accountType" :class="{ 'vip': isVip }">{{ isVip ? t('user.proVersion') :
                  t('user.freeVersion')
                }}</div>
              </div>

              <!-- 分割线 -->
              <div class="divider"></div>

              <!-- AI 点数区 -->
              <div class="creditsSection">
                <div class="left">
                  <div class="creditsRow">
                    <span class="creditsLabel">{{ t('user.aiCreditsLabel') }}</span>
                  </div>
                  <div class="creditsNumber">
                    <span class="num">{{ store.state.main.userInfo.money }}</span>
                    <span class="unit">{{ t('user.creditsUnit') }}</span>
                  </div>
                </div>
                <div class="creditsBuy" @click="showPayModal">{{ t('user.buyCredits') }}</div>
              </div>

              <!-- 分割线 -->
              <div class="divider"></div>

              <!-- 升级 Pro 卡片 -->
              <div class="vipCard" @click="showVipModal">
                <div class="vipCardLeft">
                  <div class="vipCardTitle">{{ t('user.upgradePro') }}</div>
                  <div class="vipCardSub">
                    <template v-if="isVip">
                      {{ t('user.vipExpire') }}{{ formattedVipEndDate }}{{ t('user.vipRemaining') }}{{ vipRemainingDays
                      }}{{ t('user.vipDays') }}
                    </template>
                    <template v-else>{{ t('user.founderPrice') }}</template>
                  </div>
                </div>
                <div class="vipCardRight">
                  <div class="vipCardPrice">{{ t('user.vipPrice') }}</div>
                  <div class="vipCardUnit">{{ t('user.vipPriceUnit') }}</div>
                </div>
              </div>

              <!-- 退出登录 -->
              <div class="logoutItem" @click="logout">
                {{ t('user.logout') }}
              </div>
            </div>
          </div>
          <button v-else type="button" class="login-btn" @click="showLoginDialog">
            {{ t('user.login') }}
          </button>
        </div>
      </div>
    </div>
    <!-- <div v-if="showDouble11Banner" class="double11-top-banner">
      <span class="banner-tag">{{ t('double11.tag') }}</span>
      <span class="banner-title">{{ t('double11.title') }}</span>
      <span class="banner-date">{{ t('double11.date') }}</span>
      <span class="banner-cta" @click="showVipModal">{{ t('double11.cta') }}</span>
      <span class="banner-close" @click="showDouble11Banner = false">×</span>
    </div> -->
    <div v-if="showCommunityBubble" class="community-bubble animate-fade-in">
      <button class="community-bubble-close" @click="showCommunityBubble = false" aria-label="关闭">×</button>
      <div class="community-bubble-header">
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="2.6" stroke="#635BFF" stroke-width="1.3"></circle>
          <circle cx="14.2" cy="8.2" r="2.1" stroke="#635BFF" stroke-width="1.2" opacity="0.72"></circle>
          <path d="M2.8 15.8c.35-3 2-4.5 4.3-4.5 2.4 0 4.05 1.5 4.4 4.5M11.2 12.2c.8-.7 1.75-1.05 2.9-1.05 1.8 0 3.05 1.1 3.35 3.25" stroke="#635BFF" stroke-width="1.3" stroke-linecap="round"></path>
        </svg>
        <span class="community-bubble-title">{{ t('community.bubbleTitle') }}</span>
      </div>
      <div class="community-bubble-desc">{{ t('community.bubbleDesc') }}</div>
      <button class="community-bubble-cta" @click="showCommunityBubble = false, openCommunityModal()">{{ t('nav.community') }} →</button>
      <span class="community-bubble-reward">{{ t('community.bubbleReward') }}</span>
    </div>
    <div class="map2d-container" @dragover.prevent="onDragOver" @dragleave="onDragLeave" @drop.prevent="onDrop">
      <div class="left-panel" :style="{ width: panel1SplitWidthPer * 100 + '%' }">
        <div class="toolbar">
          <div style="flex-shrink: 0;">{{ t('panel.layout') }}</div>
          <ObjTypeSelect :currentTool="currentTool" @select="changeObjTypeSelect" @showHelpModal="showHelpModal = true"
            v-if="editMode === 'scene'" />
          <button @click="triggerImportFile" type="button" v-if="editMode === 'scene'">
            {{ t('panel.importModel') }}
          </button>
          <button type="button" @click="showAiImageToModel = true" v-if="editMode === 'scene'">
            {{ t('panel.aiImageToModel') }}
          </button>
          <button @click="showAllObjSelect = true" type="button" v-if="editMode === 'scene'">
            {{ t('panel.objectList') }}({{ allObjCount }})
          </button>
          <input type="file" id="fileInput" ref="loadProgramFileInputRef" accept=".devt" style="display: none"
            @change="handleLoadProgramFileChange" />
        </div>
        <div class="canvas-container" :style="{ opacity: (isSplitting || isSplitTimeLine) ? 0 : 1 }">
          <canvas ref="canvas2DRef" class="drawing-canvas" />
          <canvas ref="canvas2DActionRef" class="drawing-canvas" />
          <div ref="handelMouse2D" class="drawing-canvas"></div>

          <!-- <img v-if="isPaningAngel && isPaningAngelMoved" class="protractor" src="protractor.png"
            :style="{ left: panningScreenCenter.x + 'px', top: panningScreenCenter.y + 'px' }" /> -->
          <div class="showGroupExit" v-if="showGroupExit">
            <div class="showGroupExitButton" @click="groupExit">{{ t('scene.exitGroupEdit') }}</div>
          </div>
        </div>
      </div>

      <div class="split-bar" @mousedown.prevent="startSplit(1)"></div>

      <div class="scene-panel" :style="{ width: panel2SplitWidthPer * 100 + '%' }">
        <div class="tools">
          <div style="flex-shrink: 0;">{{ t('panel.panorama') }}</div>
          <div style="flex-grow: 1;"></div>
          <div class="buttons">
            <button @click="showEnvironmentEditor = true" type="button" v-if="editMode === 'scene'">
              {{ t('panel.environment') }}
            </button>
          </div>
        </div>
        <!-- {{ insertTempDoor }} -->
        <div class="center-panel-content">
          <Canvas3D ref="canvas3DRefCenter" v-model:cameraState="cameraStateCenter" :camera="centerPanelCamera"
            :aspectRatio="aspectRatio2" :showCamera="true" cameraType="perspective" />
        </div>
      </div>

      <div class="split-bar" @mousedown.prevent="startSplit(2)"></div>
      <div class="scene-panel" :style="{ width: (1 - panel1SplitWidthPer - panel2SplitWidthPer) * 100 + '%' }">
        <div class="tools">
          <div style="flex-shrink: 0;">{{ t('panel.cameraLabel') }}</div>
          <!-- <span>{{ activeCameraIndexOfTimeline }}&{{ activeCameraIndex }}</span> -->
          <div class="cameraList">
            <div v-for="(item, index) in allCamera" @click="changeCamera2(index)"
              :class="{ active: activeCameraIndex === index }" class="cameraItem">{{ index + 1 }}
            </div>
          </div>
          <div class="buttons" v-if="allCamera.length && cameraRightState">
            <button type="button" @click="showAiPic">{{ t('panel.aiGeneration') }}</button>
            <button type="button" @click="exportImage">{{ t('panel.exportImage') }}</button>
          </div>
        </div>
        <div class="right-panel-content">
          <Canvas3D v-if="allCamera.length && cameraRightState && rightPanelCamera" ref="canvas3DRef2"
            :camera="rightPanelCamera" :cameraState="cameraRightState"
            :aspectRatio="cameraRightState.aspectW / cameraRightState.aspectH" :showCamera="false" :showSizeLabel="true"
            cameraType="perspective" />
          <div v-else class="noCamera">{{ t('panel.addCameraHint') }}</div>
        </div>
      </div>
    </div>

    <div v-if="editMode === 'animation'" class="timeLine" :style="{ height: timeHeight + 'px' }">
      <div class="split-bar-x" @mousedown.prevent="startSplitTimeLine()"></div>
      <TimeLine :isVip="isVip" @showBuyVip="showVipModal" />
    </div>
    <DataTypeEditPanel v-if="contextMenu?.visible && editPropTypeKey" :typeKey="editPropTypeKey"
      :editPropConfigInfo="editPropConfigInfo" v-model="editPropInputInfo"
      :initPosition="{ x: contextMenu.x, y: contextMenu.y }" @deleteContextMenuEntity="deleteContextMenuEntity"
      @close="contextMenu = null" @copyEntity="copyEntity" @moveToGroup="moveToGroup"
      @changeGlobalEditGroup="changeGlobalEditGroup" @addAnimation="handleAddAnimation" @lock="LockObj" />
    <AllWorldObjSelect v-if="showAllObjSelect" @close="showAllObjSelect = false" />
    <EnvironmentEditor v-if="showEnvironmentEditor" @close="showEnvironmentEditor = false" />
  </div>
  <div v-if="showDemos" class="allDemosContent">
    <div class="allDemosContentInner">
      <div class="title"><img class="icon" src="/favicon256.png" />{{ t('welcome.title') }}</div>
      <div class="closeBtn" @click="showDemos = false">
        <img src="../assets/close.svg" alt="close" />
      </div>
      <div class="demoList">
        <div v-if="demoIniting" class="loading">...</div>
        <div class="demoSectionTitle">{{ t('welcome.myScenes') }}</div>
        <div class="demoItem" key="newEmpty" v-if="!onlyDemos" @click="showDemos = false, handleNewSceneClick()">
          <div>{{ t('welcome.newEmpty') }}</div>
        </div>
        <div class="demoItem" key="openFile" v-if="!onlyDemos" @click="showDemos = false, loadProgramFile()">
          <div>{{ t('welcome.openFile') }}</div>
        </div>
        <div v-for="item in userScenes" :key="'user-' + item.id" class="demoItem" @click="chooseUserScene(item.id)">
          <div class="demoItemName">{{ item.name }}</div>
          <div class="demoItemTime" v-if="item.utime">最后更新：{{ formatSceneTime(item.utime) }}</div>
          <img v-if="item.preImg || item.img"
            :src="(item.preImg || item.img) + '?x-oss-process=image/resize,m_fill,h_300,w_300'" alt="scene cover" />
        </div>
        <div class="demoSectionTitle">{{ t('welcome.officialScenes') }}</div>
        <div v-for="item in allDemos" :key="item.id" class="demoItem" @click="chooseDemo(item.id)">
          <div>{{ lang === 'en' ? item.enName : item.name }}</div>
          <img :src="item.img + '?x-oss-process=image/resize,m_fill,h_300,w_300'" alt="demo cover" />
        </div>
      </div>
    </div>
  </div>
  <Login v-if="showLogin" @close="handleLoginClose" @login="handleLogin" />
  <Help v-if="showHelpModal" @close="showHelpModal = false" />
  <div v-if="initWorldLoading" class="globalLoading">...</div>
  <teleport to="#teleport" v-if="insertAdding">
    <div class="loadingContent">
      <img class="loadingIcon" src="../assets/loading_white.svg" alt="loading" />
      <!-- <div>模型初始化中，请稍后...</div> -->
    </div>
  </teleport>
  <teleport to="#teleport" v-if="isShowAiPic">
    <AiPic :initial-image="aiPicInitialImage" :image-size="{
      width: aiPicSize.width,
      height: aiPicSize.height,
    }" @close="isShowAiPic = false" />
  </teleport>
  <ShowPayModal v-if="payModalIsShow" @close="payModalIsShow = false" @paySuccess="handlePaySuccess" />
  <ShowGroupQrModal v-if="showGroupQrModal" @close="showGroupQrModal = false" />
  <AiImageToModel v-if="showAiImageToModel" @close="showAiImageToModel = false" />
  <ShowVipModal v-if="vipModalIsShow" @close="vipModalIsShow = false" @paySuccess="handleVipPaySuccess" />
  <ImportModelConfirm v-model:visible="showImportModelConfirm" :object="pendingImportData.object"
    :file="pendingImportData.file" :type="pendingImportData.type" :scale-factor="pendingImportData.scaleFactor"
    :position="pendingImportData.position" @confirm="handleImportModelConfirm" />
  <div v-if="showExportImageModal" class="exportImageModal" @click.self="showExportImageModal = false">
    <div class="exportImageModalInner">
      <div class="closeBtn" @click="showExportImageModal = false">
        <img src="../assets/close.svg" alt="close" />
      </div>
      <div class="title">{{ t('export.title') }}</div>
      <div class="exportSizeList">
        <div class="exportSizeItem" @click="doExportImage(720)">
          <div class="sizeLabel">720</div>
          <div class="sizeDesc">{{ t('export.standard') }}</div>
        </div>
        <div class="exportSizeItem" @click="doExportImage(1080)">
          <div class="sizeLabel">1080</div>
          <div class="sizeDesc">{{ t('export.hd') }}</div>
          <span class="proBadge">{{ t('export.pro') }}</span>
        </div>
        <div class="exportSizeItem" @click="doExportImage(2048)">
          <div class="sizeLabel">2048</div>
          <div class="sizeDesc">{{ t('export.ultraHd') }}</div>
          <span class="proBadge">{{ t('export.pro') }}</span>
        </div>
        <div class="exportSizeItem">
          <input type="number" max="2048" v-model="exportCustomWidth" :placeholder="t('export.customWidth')"
            class="customInput" />
          <button class="customExportBtn" @click="doExportCustomImage">{{ t('export.export') }}</button>
          <span class="proBadge">{{ t('export.pro') }}</span>
        </div>
      </div>
    </div>
  </div>
  <!-- 新建场景命名覆层 -->
  <div v-if="showNewSceneOverlay" class="newSceneModal" @click.self="showNewSceneOverlay = false">
    <div class="newSceneModalInner">
      <div class="title">{{ t('welcome.newEmpty') }}</div>
      <input v-model="newSceneNameInput" type="text" class="sceneNameInput"
        :placeholder="t('welcome.sceneNamePlaceholder')" @keyup.enter="confirmCreateScene" autofocus />
      <div class="modalButtons">
        <button @click="showNewSceneOverlay = false">{{ t('common.cancel') }}</button>
        <button class="primary" @click="confirmCreateScene" :disabled="!newSceneNameInput.trim()">{{
          t('common.confirm') }}</button>
      </div>
    </div>
  </div>
  <!-- 保存 loading -->
  <teleport to="#teleport" v-if="saveLoading">
    <div class="loadingContent">
      <img class="loadingIcon" src="../assets/loading_white.svg" alt="loading" />
      <div>{{ t('common.saving') }}</div>
    </div>
  </teleport>
  <!-- 关闭前保存确认弹窗（与浏览器原生 beforeunload 提示配合） -->
  <div v-if="showCloseConfirm" class="closeConfirmModal" @click.self="showCloseConfirm = false">
    <div class="closeConfirmModalInner">
      <div class="closeConfirmTitle">未保存的修改</div>
      <div class="closeConfirmDesc">您有未保存的修改，关闭前要怎么处理？</div>
      <div class="closeConfirmButtons">
        <button class="btn-secondary" @click="handleCloseConfirmCancel">取消</button>
        <button class="btn-danger" @click="handleCloseConfirmDiscard">不保存</button>
        <button class="btn-primary" :disabled="saveLoading" @click="handleCloseConfirmSave">
          {{ saveLoading ? '保存中...' : '保存并关闭' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue'
import { t, lang, toggleLang } from '@/i18n'
import axios from 'axios'
import * as THREE from 'three'
import JSZip from 'jszip';
import request from '@/utils/request'
import { Point } from '../types'
import { PlaneGroupEntity } from '../entities/planeGroup/entity'
import Canvas3D from '../components/Canvas3D.vue'
import { CameraState } from '@/types/camera'
import { allFileKeys } from '@/entities'
import initAllPlugin from '@/entities/initAllPlugin'
import { PointEntityClass } from '@/types/pointEntity'
import { BaseObjData, HandelInfo, LineObjData, PointObjData } from '@/types/map2d'
import { CameraData } from '@/entities/camera/index.d'
import { ImportFileType, ObjOutputFileType } from '@/entities/allObjs'
import ObjTypeSelect from '@/components/ObjTypeSelect.vue'
import EnvironmentEditor from '@/components/EnvironmentEditor.vue'
import Login from '@/components/Login.vue'
import { useStore } from 'vuex';
import { EditMode, Store } from '@/store';
import Help from '@/components/help.vue'
import processUploadedFile from '@/utils/processUploadedFile';
import DataTypeEditPanel from './DataTypeEditPanel.vue'
import { BaseEntityClass } from '@/types/baseEntity';
import { LineEntityClass } from '@/types/lineEntity';
import AllWorldObjSelect from '@/components/AllWorldObjSelect.vue'
import message from '@/utils/message';
import importOutObj from '@/utils/importOutObj';
import { sleep } from '@/utils/sleep';
import { downloadWorld, buildSaveData, fileData } from '@/utils/saveWorld';
import AiPic from '@/components/aiPic.vue'
import ShowPayModal from '@/components/showPayModal.vue'
import ShowGroupQrModal from '@/components/showGroupQrModal.vue'
import ShowVipModal from '@/components/showVipModal.vue'
import AiImageToModel from '@/components/AiImageToModel.vue'
import WorldState from '@/utils/worldState';
import { editItem } from '@/utils/editItem';
import WorldGroup, { EnvironmentConfig } from '@/world/world';
import { PlaneGroupData } from '@/entities/planeGroup/index.d';
import canvas2DSceneManage from '@/utils/canvas2DSceneManage'
import bindDanvas2DSceneDefaultEvent from '@/utils/bindDanvas2DSceneDefaultEvent';
import setHoverPoint from '@/utils/setHoverPoint';
import TimeLine from '@/components/timeLine.vue'
import { TimelineData, timelineState } from '@/utils/timelineManage';
import generateClipId from '@/utils/generateClipId';
import ImportModelConfirm from '@/components/ImportModelConfirm.vue';
import { handleLoadedObject } from '@/utils/handleLoadedObject';
// @ts-ignore
import initDefaultData from '@/utils/initDefaultData.json'
import Canvas2DScene from '@/utils/canvas2DScene';
import OSS from 'ali-oss';

// 未保存修改标记（模块级变量，beforeunload 时直接读取，绕开 Vuex 异步）
// 同时挂到 window 上供子组件（如 EnvironmentEditor）直接访问
let _hasUnsavedChanges = false
Object.defineProperty(window, '__hasUnsavedChanges', {
  get() { return _hasUnsavedChanges },
  set(v: boolean) { _hasUnsavedChanges = v },
  configurable: true,
})
// 初始化保护，加载场景期间不标记
let _isInitializing = false

// 关闭前保存确认弹窗
const showCloseConfirm = ref(false)

const canvas2DRef = ref<HTMLCanvasElement | null>(null)
const canvas2DActionRef = ref<HTMLCanvasElement | null>(null)
const handelMouse2D = ref<HTMLDivElement | null>(null)
const canvas3DRefCenter = ref<typeof Canvas3D | null>(null)
const canvas3DRef2 = ref<typeof Canvas3D | null>(null)
const activeToolsIndex = ref(-1)
const currentTool = ref<string | 'drag'>('drag')
const lastPoint = ref<Point | null>(null)
const isMenuing = ref(false);
const panel1SplitWidthPer = ref(0.35)
const panel2SplitWidthPer = ref(0.35)
const maxTimeHeight = 400;
const timeHeight = ref(200)
const isSplitting = ref(false)
const isSplitTimeLine = ref(false)
const showLogin = ref(false)
const showDouble11Banner = ref(true)
const showCommunityBubble = ref(false)
const sceneInited = ref(false)
const showDemos = ref(false)
const onlyDemos = ref(false)
const showHelpModal = ref(false)
const initWorldLoading = ref(false)
const allDemos = ref<{
  id: number,
  img: string,
  name: string,
  enName: string,
}[]>([])
const demoIniting = ref(false)

// 云端场景管理
const currentSceneId = ref<number | null>(null)
const currentSceneName = ref('')
const showNewSceneOverlay = ref(false)
const newSceneNameInput = ref('')
const userScenes = ref<{
  id: number,
  name: string,
  img: string,
  ctime: string,
  preImg: string,
  utime: string,
}[]>([])
const saveLoading = ref(false)

// 拖拽上传相关状态
const isDragOver = ref(false)

const store = useStore<Store>()
const aspectRatio2 = ref(1)

const cameraStateCenter = ref<CameraState>({
  targetPositionX: 0,
  targetPositionY: 0,
  targetPositionZ: 0,
  radius: 800,
  angleX: 0,
  angleY: Math.PI / 4,
  aspectW: 1,
  aspectH: 1,
})
const allCamera = ref<CameraState[]>([])
const cameraRightState = ref<CameraState | null>(null)
const lockObjCount = ref(0)
const allObjCount = ref(0)
const isShowAiPic = ref(false)
const aiPicInitialImage = ref('')
const aiPicSize = ref({
  width: 1024,
  height: 768,
})
type ObjFileType = {
  id: number,
  name: string,
  child: {
    id: string,
    name: string,
    type: number,
  }[]
}
const ObjFileTypes = ref<Array<ObjFileType>>([])
let menuEntity: BaseEntityClass<any> | null = null
let menuEntiryHandelInfo: HandelInfo | null = null;// 选中的对象的柄信息
const insertAdding = ref(false)

const centerPanelCamera = ref(new THREE.PerspectiveCamera(55, aspectRatio2.value, 0.1, 20000));
const rightPanelCamera = ref<THREE.PerspectiveCamera | THREE.OrthographicCamera>();

const payModalIsShow = ref(false)
const showGroupQrModal = ref(false)
const vipModalIsShow = ref(false)
const showAiImageToModel = ref(false)

// 导出图片弹窗
const showExportImageModal = ref(false)
const exportCustomWidth = ref('')

// 模型导入确认弹窗
const showImportModelConfirm = ref(false)
const pendingImportData = ref<{
  object: THREE.Group | THREE.Mesh | null
  file: File | null
  type: string
  scaleFactor: number
  position: THREE.Vector3
}>({
  object: null,
  file: null,
  type: '',
  scaleFactor: 1,
  position: new THREE.Vector3(),
})

const isVip = computed(() => {
  if (!store.state.main.userInfo) {
    return false;
  }
  const vipEndDate = store.state.main.userInfo.vipEndDate
  if (!vipEndDate) return false
  return new Date(vipEndDate).getTime() > Date.now()
})

const formattedVipEndDate = computed(() => {
  const vipEndDate = store.state.main.userInfo.vipEndDate
  if (!vipEndDate) return ''
  const d = new Date(vipEndDate)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
})

const vipRemainingDays = computed(() => {
  const vipEndDate = store.state.main.userInfo.vipEndDate
  if (!vipEndDate) return 0
  const diff = new Date(vipEndDate).getTime() - Date.now()
  if (diff <= 0) return 0
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
})

const editMode = computed<EditMode>(() => store.state.main.editMode)

function setEditMode(mode: EditMode) {
  store.dispatch('main/setEditMode', mode)
  if (mode === 'animation') {
    window.gtag('event', 'editMode', { mode })
  }
  timelineState.isPlaying = mode === 'animation';
  if (mode === 'scene') {
    console.log('timelineState.timelineData', timelineState.timelineData)
    // 把所有有动画状态的对象恢复到默认编辑态数据
    timelineState.timelineData.clips.forEach(v => {
      const entity = window.worldApi.children.find(vv => {
        return vv.getOriginalData().id === v.entityId
      })
      if (!entity) return;
      entity.setAnimationData({})
    })
  }
  nextTick(() => {
    updateCanvasSize()
  })
}

initAllPlugin();

const updateCanvasSize = () => {
  const container = document.querySelector('.map2d-container')
  if (!container) return
  canvas2DSceneManage.resize()

  const centerPanelContainer = document.querySelector('.center-panel-content')
  if (centerPanelContainer) {
    const canvasRect = centerPanelContainer.getBoundingClientRect()
    const width = Math.floor(canvasRect.width)
    const height = Math.floor(canvasRect.height)

    if (width > 0 && height > 0) {
      aspectRatio2.value = width / height
    }
  }

  const canvas3DPanel = canvas3DRefCenter.value
  if (canvas3DPanel) {
    canvas3DPanel.resize();
  }
  const canvas3DPanel2 = canvas3DRef2.value
  if (canvas3DPanel2) {
    canvas3DPanel2.resize();
  }
  canvas2DSceneManage.renderPreview()
}

const contextMenu = ref<{
  visible: boolean;
  x: number;
  y: number;
  type: string;
  index: number;
  wallIndex?: number;
  pointIndex?: number;
  thickness?: number
} | null>(null)

const editPropConfigInfo = ref<editItem[]>([])
const editPropInputInfo = ref<any>({})
const editPropTypeKey = ref<string>()
const editSnapPoint = ref<HandelInfo>()
const editPropTypeIndex = ref<number>(-1)
const showAllObjSelect = ref(false)
const showEnvironmentEditor = ref(false)

const worldState = new WorldState()
window.worldState = worldState

const worldApi = new WorldGroup(null, {
  id: 'world',
  childrenData: [
  ],
  x: 0,
  y: 0,
  z: 0,
  angleY: 0,
  name: t('scene.world'),
})
window.worldApi = worldApi
const showGroupExit = ref<boolean>(false)
window.globalEditGroup = worldApi

allObjCount.value = worldApi.getAllObjectCount()

const activeCameraIndexOfWorldState = ref(0)
const activeCameraIndexOfTimeline = ref(0)

const activeCameraIndex = computed(() => {
  if (editMode.value === 'animation') {
    if (activeCameraIndexOfTimeline.value === -1) {
      return activeCameraIndexOfWorldState.value
    } else {
      return activeCameraIndexOfTimeline.value
    }
  } else {
    return activeCameraIndexOfWorldState.value
  }
})

async function initCameraList() {
  // console.log('timelineState.currentTime', timelineState.currentTime)
  const allCameraTypeKey = ['camera', 'directionCamera'];
  const allTypesCameraList: CameraData[] = []
  const allTypesCameraObjList: PointEntityClass<PointObjData>[] = []
  allCameraTypeKey.forEach(typeKey => {
    if (worldApi.getTypeListEntity(typeKey)) {
      worldApi.getTypeListEntity(typeKey).forEach(item => {
        if (item instanceof PointEntityClass && item.realyCamera) {
          allTypesCameraObjList.push(item);
        }
      })
    }
    allTypesCameraList.push(...worldApi.getTypeObjectsData(typeKey) as CameraData[]);
  });
  const allCameraList: CameraState[] = [];
  (allTypesCameraList as CameraData[]).forEach(cameraData => {
    allCameraList.push({
      targetPositionX: cameraData.targetPositionX,
      targetPositionY: cameraData.targetPositionY,
      targetPositionZ: cameraData.targetPositionZ,
      positionX: cameraData.x,
      positionY: cameraData.y,
      positionZ: cameraData.z,
      fov: cameraData.fov,
      aspectW: cameraData.aspectW,
      aspectH: cameraData.aspectH,
    });
  })
  allCamera.value = allCameraList
}
async function changeCamera2(activeIndex: number = 0) {
  // console.log('timelineState.currentTime', timelineState.currentTime)
  const allCameraTypeKey = ['camera', 'directionCamera'];
  const allTypesCameraObjList: PointEntityClass<PointObjData>[] = []
  allCameraTypeKey.forEach(typeKey => {
    if (worldApi.getTypeListEntity(typeKey)) {
      worldApi.getTypeListEntity(typeKey).forEach(item => {
        if (item instanceof PointEntityClass && item.realyCamera) {
          allTypesCameraObjList.push(item);
        }
      })
    }
  })

  // cameraRightPanel.value = allTypesCameraList[activeIndex];
  await sleep(10);
  cameraRightState.value = allCamera.value[activeIndex]
  if (timelineState.isPlaying) {
    const originTimes = timelineState.timelineData.activeCameraIndexTimes;
    // 如果有恰好命中的，直接更新index
    for (let i = 0; i < originTimes.length; i++) {
      const item = originTimes[i]
      if (item.time === timelineState.currentTime) {
        item.index = activeIndex
      }
    }
    originTimes.push({
      index: activeIndex,
      time: timelineState.currentTime,
    })
    originTimes.sort((a, b) => a.time - b.time)
    for (let i = originTimes.length - 1; i >= 0; i--) {
      if (originTimes[i - 1] && originTimes[i - 1].index === originTimes[i].index) {
        originTimes.splice(i, 1)
      }
    }
    timelineState.triggerChange()
    timelineState.triggerChangeCurrentTime()
    // activeCameraIndexOfTimeline.value = timelineState.getAnimationCameraIndexAtCurrentTime();
  } else {
    activeCameraIndexOfWorldState.value = activeIndex
    worldState.activeCameraIndex = activeIndex
    const allCameraObjList: BaseEntityClass<BaseObjData>[] = [];
    allCameraTypeKey.forEach(typeKey => {
      const typeItemList = worldApi.getTypeListEntity(typeKey);
      if (typeItemList) {
        allCameraObjList.push(...typeItemList);
      }
    })
    if (allCameraObjList) {
      allCameraObjList.forEach((cameraItem, index) => {
        if (index === activeIndex) {
          // @ts-ignore
          if (cameraItem.active === false) {
            // @ts-ignore
            cameraItem.active = true
            // cameraItem.markObjectIsDirty()
          }
        } else {
          // @ts-ignore
          if (cameraItem.active === true) {
            // @ts-ignore
            cameraItem.active = false
            // cameraItem.markObjectIsDirty()
          }
        }
      })
      canvas2DSceneManage.renderPreview()
    }
    if (allTypesCameraObjList[activeIndex] && allTypesCameraObjList[activeIndex].realyCamera) {
      rightPanelCamera.value = allTypesCameraObjList[activeIndex].realyCamera
    }
  }
}

// @ts-ignore
window.get3DCanvas = () => {
  // console.log(canvas3DRef2.value)
  // // @ts-ignore
  // window.fff = canvas3DRef2;
  if (canvas3DRef2.value) {
    return canvas3DRef2.value.getCanvas()
  }
}

let scene2D: Canvas2DScene

let keyDownHandler: ((e: KeyboardEvent) => void) | null = null

async function initScene() {
  sceneInited.value = true
  _isInitializing = true
  try {
    const res = await axios.get('https://api.studying1v1.com/video/objectFileType')
    const data = res.data as Array<{
      id: number,
      name: string,
      child: {
        id: string,
        name: string,
        type: number,
      }[]
    }>;
    axios.get('https://api.studying1v1.com/video/scene/demoList').then(res => {
      console.log('res.data', res.data)
      allDemos.value = res.data
      if (res.data.length) {
        showDemos.value = true
      }
    })
    // 加载用户云端场景列表
    loadUserScenes()
    ObjFileTypes.value = data;
  } catch (e) {
  }

  worldApi.onWorldChange((type, objList) => {
    // 初始化阶段（加载场景时）不标记 dirty，避免一进来就提示
    if (!_isInitializing) {
      _hasUnsavedChanges = true
    }
    if (['add', 'remove'].includes(type)) {
      allObjCount.value = worldApi.getAllObjectCount();
      setTimeout(reRender3D, 30)
    } else if (type === 'change') {
      // console.log('contextMenu', objList)
      if (contextMenu.value && contextMenu.value.visible) {
        // console.log('contextMenu', objList)
        const type = contextMenu.value.type
        const index: number = contextMenu.value.index
        const find = objList.find((v) => {
          if (v.type === type) {
            const typeList = worldApi.getTypeListEntity(type)
            if (typeList) {
              const obj = typeList[index]
              if (obj === v) {
                return true;
              }
            }
          }
          return false
        })
        if (find) {
          const allKey = Object.keys(editPropInputInfo.value)
          const getData: Record<string, any> = find.getData()
          allKey.forEach((key: string) => {
            if (key in getData && key in editPropInputInfo.value) {
              if (editPropInputInfo.value[key] !== getData[key]) {
                editPropInputInfo.value[key] = getData[key]
              }
            }
          })
        }
      }
      nextTick(reRender3D)
    }
    lockObjCount.value = worldApi.lockedObjList.length
    const findCamera = objList.find((item) => {
      return item instanceof PointEntityClass && item.realyCamera;
    })
    if (findCamera) {
      if (type === 'remove' && activeCameraIndexOfWorldState.value === allCamera.value.length - 1) {
        worldState.activeCameraIndex = 0
        activeCameraIndexOfWorldState.value = 0;
      }
      if (timelineState.isPlaying) {
        // changeCamera2(activeCameraIndex.value)
      } else {
        initCameraList();
        changeCamera2(activeCameraIndexOfWorldState.value)
      }
    }
  })
  const canvasContainer = document.querySelector('.canvas-container')!
  // (0,0)位移到中央
  const canvasRect = canvasContainer.getBoundingClientRect()
  const dx = canvasRect.width / 2
  const dy = canvasRect.height / 2
  window.scene2D = canvas2DSceneManage.addScene(
    [
      canvas2DRef.value!,
      canvas2DActionRef.value!,
      handelMouse2D.value!,
    ],
    canvasRect.width,
    canvasRect.height,
    1,
    {
      x: dx,
      y: dy,
    }
  );
  bindDanvas2DSceneDefaultEvent(window.scene2D)
  window.scene2D.onClick(() => {
    contextMenu.value = null
  })
  window.scene2D.onMouseDown((point) => {
    contextMenu.value = null;
    if (window.globalEditGroup.insertTempObj) return;
    isMenuing.value = point.button === 2
  })
  window.scene2D.onMouseUp((point) => {
    if (isMenuing.value) {
      handleContextMenu(point)
      canvas2DSceneManage.list[0].isPaningAngel = false
      canvas2DSceneManage.list[0].isPanningScreen = false
      return;
    }
    canvas2DSceneManage.list[0].matchHandelObj = null
    canvas2DSceneManage.list[0].matchedHandelInfo = null
    canvas2DSceneManage.list[0].isPanningScreen = false
  })
  window.scene2D.onInsertAdding((value) => {
    insertAdding.value = value
  })

  canvas2DSceneManage.renderPreview()
  nextTick(() => {
    const match = location.href.match(/initId=(\d+)/);
    if (match) {
      import('@/utils/initByObjId').then(({ default: initByObjId }) => {
        const data = initByObjId(Number(match[1]))
        initWorldByData(data).finally(() => {
          showDemos.value = false
          demoIniting.value = false
        })
      })
    }
  })
  window.addEventListener('resize', () => updateCanvasSize())
  updateCanvasSize()

  const handleKeyDown = async (event: KeyboardEvent) => {
    // 检测 Ctrl+S (Windows/Linux) 或 Command+S (Mac)
    const tempPointInsertData = canvas2DSceneManage.list[0].tempPointInsertData;
    if ((event.ctrlKey || event.metaKey)) {
      if (event.key === 's') {
        event.preventDefault(); // 阻止浏览器保存网页
        saveDrawing();
      } else if (event.key === 'z') {
        console.log('撤销一步')
        if (window.globalEditGroup.insertTempObj && window.globalEditGroup.insertTempObj instanceof LineEntityClass) {
          const data = window.globalEditGroup.insertTempObj.getData()
          if (tempPointInsertData.length === 1) {
            window.globalEditGroup.insertTempObj.beforeRemove()
            window.globalEditGroup.insertTempObj = null;
            canvas2DSceneManage.list[0].tempPointInsertData = []
            lastPoint.value = null
            setHoverPoint(null)
            message.info(t('scene.exitDrawing'))
          } else {
            // tempPointInsertData去掉最后一项
            tempPointInsertData.pop()
            data.points = tempPointInsertData;
            window.globalEditGroup.insertTempObj.setData(data)
            canvas2DSceneManage.renderPreview()
          }
        }
      }
    } else if (event.key === 'Escape') {
      if (window.globalEditGroup.insertTempObj) {
        if (window.globalEditGroup.insertTempObj instanceof LineEntityClass) {
          insertAdding.value = true
          window.globalEditGroup.insertTempObj.setPreparePoint(tempPointInsertData)
          const insertData = window.globalEditGroup.insertTempObj.getData()
          if (tempPointInsertData.length >= 2) {
            await window.globalEditGroup.add(currentTool.value, [insertData])
          }
          window.globalEditGroup.insertTempObj.beforeRemove()
          window.globalEditGroup.insertTempObj = null;
          canvas2DSceneManage.renderPreview()
          canvas2DSceneManage.list[0].tempPointInsertData = []
          lastPoint.value = null
          setHoverPoint(null)
          setTimeout(() => {
            insertAdding.value = false
          }, 300)// 至少停留300毫秒，防止出现那种闪现的效果。
        } else {
          window.globalEditGroup.insertTempObj.beforeRemove()
          window.globalEditGroup.insertTempObj = null;
          canvas2DSceneManage.renderPreview()
        }
      } else if (window.scene2D.beCopyEntity) {
        if (window.scene2D.beCopyEntity instanceof LineEntityClass) {
          window.scene2D.beCopyEntity.applyOffsetToData()
        }
        window.scene2D.beCopyEntity = null
        window.scene2D.beCopyEntityHandelInfo = null
        window.scene2D.matchHandelObj = null
        canvas2DSceneManage.renderPreview()
      } else if (window.globalEditGroup !== worldApi) {
        groupExit()
      }
      currentTool.value = 'drag'
    }
  }

  keyDownHandler = handleKeyDown
  window.addEventListener('mousemove', handleMouseMoveSplit)
  window.addEventListener('mouseup', handleMouseUpSplit)
  window.addEventListener('mousemove', handleMouseMoveTimeLine)
  window.addEventListener('mouseup', handleMouseUpTimeLine)

  // 劫持Ctrl+S保存事件
  window.addEventListener('keydown', handleKeyDown)

  // 初始默认数据
  console.log('initDefaultData', initDefaultData)
  await initWorldByData(initDefaultData)

  timelineState.onChangeCurrentTime(() => {
    activeCameraIndexOfTimeline.value = timelineState.getAnimationCameraIndexAtCurrentTime();
    // console.log('kkkkk', activeCameraIndexOfTimeline.value)
    // console.log('activeCameraIndexOfTimeline.value', activeCameraIndexOfTimeline.value)
    if (allCamera.value[activeCameraIndexOfTimeline.value]) {
      const activeIndex = activeCameraIndexOfTimeline.value
      cameraRightState.value = allCamera.value[activeIndex]
      const allCameraTypeKey = ['camera', 'directionCamera'];
      const allTypesCameraObjList: PointEntityClass<PointObjData>[] = []
      allCameraTypeKey.forEach(typeKey => {
        if (worldApi.getTypeListEntity(typeKey)) {
          worldApi.getTypeListEntity(typeKey).forEach(item => {
            if (item instanceof PointEntityClass && item.realyCamera) {
              allTypesCameraObjList.push(item);
            }
          })
        }
      })
      if (allTypesCameraObjList[activeIndex] && allTypesCameraObjList[activeIndex].realyCamera) {
        rightPanelCamera.value = allTypesCameraObjList[activeIndex].realyCamera
      }
    }
    canvas3DRefCenter.value?.reRender()
    canvas3DRef2.value?.reRender()
  })

  // 动画数据变更也标记 dirty
  timelineState.onChange(() => {
    if (!_isInitializing) {
      _hasUnsavedChanges = true
    }
  })

  _isInitializing = false
}

// 浏览器关闭/刷新时，有未保存修改则提示
// 1. 设 e.returnValue 触发浏览器原生提示（原生提示会暂停页面卸载，等用户选"离开/留下"）
// 2. 同时设 Vue ref 显示自定义弹窗（但此时浏览器会先弹原生提示，等用户点"留下"后页面恢复，自定义弹窗才真正渲染出来）
//    如果用户点"离开"，页面直接卸载，自定义弹窗来不及渲染就消失了，无副作用
const beforeUnloadHandler = (e: BeforeUnloadEvent) => {
  if (_hasUnsavedChanges) {
    e.preventDefault()
    e.returnValue = ''
    showCloseConfirm.value = true
    return ''
  }
}
window.addEventListener('beforeunload', beforeUnloadHandler)

onMounted(async () => {
  const isLoggedIn = await initUserInfo()
  if (!isLoggedIn) {
    showLogin.value = true
    return
  }
  initScene()
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', beforeUnloadHandler)
  if (keyDownHandler) {
    window.removeEventListener('keydown', keyDownHandler)
  }
})

// === 关闭前保存确认弹窗的三个按钮 ===
function handleCloseConfirmCancel() {
  // 取消 = 我不想关了，继续编辑
  showCloseConfirm.value = false
}

function handleCloseConfirmDiscard() {
  // 不保存 = 扔掉修改，清掉 dirty 让下次关闭不再提示
  _hasUnsavedChanges = false
  showCloseConfirm.value = false
  message.info('已放弃未保存的修改')
}

async function handleCloseConfirmSave() {
  // 保存并关闭 = 先调 saveDrawing，保存成功后清 dirty 并尝试关闭窗口
  showCloseConfirm.value = false
  await saveDrawing()
  if (!_hasUnsavedChanges) {
    // 保存成功，尝试关闭（只有脚本打开的窗口才能 close，否则浏览器会忽略）
    window.close()
  }
}

const loadProgramFileInputRef = ref<HTMLInputElement | null>(null)

const triggerImportFile = () => {
  window.gtag('event', 'triggerImportFile')
  const inputDom = document.createElement('input')
  inputDom.type = 'file'
  inputDom.accept = '.fbx,.obj,.glb'
  inputDom.style.display = 'none'
  document.body.appendChild(inputDom)
  function change(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (file) {
      importOutObj2(file)
    }
    // 销毁 input 元素
    inputDom.remove()
    inputDom.removeEventListener('change', change)
  }
  inputDom.addEventListener('change', change)
  inputDom.click()
}

const saveDrawing = async () => {
  activeToolsIndex.value = -1
  if (currentSceneId.value) {
    // 已有云端场景，直接 update
    await updateScene()
  } else {
    // 新建场景，需要先创建云端记录
    showNewSceneOverlay.value = true
  }
}

// 下载到本地（保留原有功能）
const saveDrawingLocal = async () => {
  activeToolsIndex.value = -1
  await downloadWorld(
    canvas2DSceneManage.list[0].panOffset,
    canvas2DSceneManage.list[0].level,
    cameraStateCenter.value,
    activeCameraIndexOfWorldState.value,
  )
}

// === 云端场景管理 ===

async function captureCanvasToPreImg(sceneId?: string | number | null): Promise<string | null> {
  try {
    const canvas3DPanel = canvas3DRefCenter.value
    if (!canvas3DPanel) return null

    // 确保渲染最新帧
    canvas3DPanel.reRender()

    const canvas = canvas3DPanel.getCanvas()
    if (!canvas) return null

    // canvas → 200x200 缩略图 → blob → file
    const size = 200
    const tmpCanvas = document.createElement('canvas')
    tmpCanvas.width = size
    tmpCanvas.height = size
    const tmpCtx = tmpCanvas.getContext('2d')
    if (!tmpCtx) return null
    // 居中裁剪（cover 模式），保持长宽比填满 200x200
    const srcW = canvas.width
    const srcH = canvas.height
    const scale = Math.max(size / srcW, size / srcH)
    const dw = srcW * scale
    const dh = srcH * scale
    const dx = (size - dw) / 2
    const dy = (size - dh) / 2
    tmpCtx.drawImage(canvas, dx, dy, dw, dh)

    const blob: Blob = await new Promise<Blob>((resolve, reject) => {
      tmpCanvas.toBlob((b: Blob | null) => {
        if (b) resolve(b); else reject(new Error('toBlob failed'))
      }, 'image/png')
    })
    const file = new File([blob], `scene-preImg.png`, { type: 'image/png' })

    // 获取 OSS 上传凭证
    const resp = await request.get('/video/materialLibrary/getUploadKey')
    if (!resp.data.result) {
      console.error('getUploadKey failed:', resp.data.data)
      return null
    }
    const token: { AccessKeyId: string; AccessKeySecret: string; SecurityToken: string } = resp.data.data

    const client = new OSS({
      region: 'oss-cn-beijing',
      accessKeyId: token.AccessKeyId,
      accessKeySecret: token.AccessKeySecret,
      stsToken: token.SecurityToken,
      bucket: 'video-user-obj',
      secure: true,
      timeout: 240000,
    })

    // 绑定场景 ID：update 时用固定名覆盖，create 时用临时名（仅一次）
    const ossObjectName = sceneId
      ? `preImg/${sceneId}.png`
      : `preImg/new-${Date.now()}.png`

    const result = await client.put(ossObjectName, file, {
      headers: { 'Content-Type': 'image/png' },
    })
    if (!result) return null

    const { url } = result
    await request.post('/video/userImg/upload', { url })
    return url
  } catch (e) {
    console.error('captureCanvasToPreImg error', e)
    return null
  }
}

async function handleNewSceneClick() {
  _isInitializing = true
  _hasUnsavedChanges = false
  worldApi.clearAll()
  currentSceneId.value = null
  currentSceneName.value = ''
  newSceneNameInput.value = ''
  await initWorldByData(initDefaultData)
  timelineState.timelineData = { duration: 30, clips: [], activeCameraIndexTimes: [] }
  _isInitializing = false
  showNewSceneOverlay.value = true
}

async function confirmCreateScene() {
  const name = newSceneNameInput.value.trim()
  if (!name) return
  showNewSceneOverlay.value = false
  currentSceneName.value = name
  saveLoading.value = true
  try {
    const data = await buildSaveData(
      canvas2DSceneManage.list[0].panOffset,
      canvas2DSceneManage.list[0].level,
      cameraStateCenter.value,
      activeCameraIndexOfWorldState.value,
    )
    const preImg = await captureCanvasToPreImg()
    const res = await request.post('/video/userScene/create', {
      name,
      json: JSON.stringify(data),
      preImg: preImg || '',
    })
    if (res.status === 200 && res.data) {
      currentSceneId.value = res.data.id || res.data
      _hasUnsavedChanges = false
      message.success(t('common.saveSuccess'))
      await loadUserScenes()
    }
  } catch (e) {
    console.error('create scene error', e)
    message.error(t('common.saveFail'))
  } finally {
    saveLoading.value = false
  }
}

async function updateScene() {
  saveLoading.value = true
  try {
    const data = await buildSaveData(
      canvas2DSceneManage.list[0].panOffset,
      canvas2DSceneManage.list[0].level,
      cameraStateCenter.value,
      activeCameraIndexOfWorldState.value,
    )
    const preImg = await captureCanvasToPreImg(currentSceneId.value)
    const res = await request.put('/video/userScene/update', {
      id: currentSceneId.value,
      name: currentSceneName.value,
      json: JSON.stringify(data),
      preImg: preImg || '',
    })
    if (res.status === 200) {
      _hasUnsavedChanges = false
      message.success(t('common.saveSuccess'))
      await loadUserScenes()
    }
  } catch (e) {
    console.error('update scene error', e)
    message.error(t('common.saveFail'))
  } finally {
    saveLoading.value = false
  }
}

async function loadUserScenes() {
  try {
    const res = await request.get('/video/userScene/myList')
    if (res.status === 200 && Array.isArray(res.data)) {
      userScenes.value = res.data
    }
  } catch (e) {
    console.error('load user scenes error', e)
  }
}

function formatSceneTime(time: string) {
  if (!time) return ''
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function chooseUserScene(id: number) {
  demoIniting.value = true
  _isInitializing = true
  _hasUnsavedChanges = false
  try {
    const res = await request.get(`/video/userScene/detail/${id}`)
    if (res.status === 200 && res.data) {
      const data: {
        id: number,
        ctime: string,
        json: string,
        name: string,
        uid: number,
        utime: string,
      } = res.data;
      console.log('load user scene detail', data)
      worldApi.clearAll()
      activeToolsIndex.value = -1
      currentSceneId.value = data.id
      currentSceneName.value = data.name || ''

      const sceneData = JSON.parse(data.json)
      await initWorldByData(sceneData)
      if (sceneData.timelineData && sceneData.timelineData.clips?.length > 0) {
        timelineState.timelineData = sceneData.timelineData
      } else {
        timelineState.timelineData = { duration: 30, clips: [], activeCameraIndexTimes: [] }
      }
      showDemos.value = false
    }
  } catch (e) {
    console.error('load user scene error', e)
    message.error(t('common.loadFail'))
  } finally {
    demoIniting.value = false
    _isInitializing = false
  }
}

const loadProgramFile = () => {
  activeToolsIndex.value = -1
  loadProgramFileInputRef.value?.click()
}

const handleLoadProgramFileChange = async (e: Event) => {
  _isInitializing = true
  _hasUnsavedChanges = false
  worldApi.clearAll()
  initWorldLoading.value = true
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) {
    initWorldLoading.value = false
    return
  }

  // 1. 解压 ZIP
  const zip = await JSZip.loadAsync(file);
  const t = await zip.file('scene.json');
  if (!t) {
    initWorldLoading.value = false
    return
  }
  // 2. 读取 scene.json
  const sceneJsonText: string = await t.async('string');
  const sceneData: fileData & {
    importFile: ImportFileType[]
    allImportImgs: string[]
    panOffset: Point
    zoomLevel: number
    cameraState: CameraState
    activeCameraIndex: number
    environmentConfig?: EnvironmentConfig
    timelineData?: TimelineData
  } = JSON.parse(sceneJsonText);

  const allFileTypeId: Set<string> = new Set();

  if (sceneData.importFile && sceneData.importFile.length) {
    for (const v of sceneData.importFile) {
      allFileTypeId.add(v.fileTypeId);
    }
  }
  if (sceneData.planeGroup && sceneData.planeGroup.length) {
    (sceneData.planeGroup as PlaneGroupData[]).forEach((planeGroupItem: PlaneGroupData) => {
      if (planeGroupItem.childrenData) {
        planeGroupItem.childrenData.forEach((childItem) => {
          if (childItem.type === 'importFile') {
            // @ts-ignore
            allFileTypeId.add(childItem.value.fileTypeId);
          }
        })
      }
    })
  }
  const fileTypes = Array.from(allFileTypeId)
  for (let i = 0; i < fileTypes.length; i++) {
    const fileTypeId = fileTypes[i]
    const read = await zip.file(`assets/${fileTypeId}`);
    if (!read) continue
    const blob = await read.async('blob');
    const file = new File([blob], fileTypeId, { type: blob.type || 'application/octet-stream' })

    const customObjItem: ImportFileType = {
      fileTypeId,
      file,
    }
    window.worldState.allImportFiles.push(customObjItem)
  }

  if (sceneData.allImportImgs && sceneData.allImportImgs.length) {
    for (const fileTypeId of sceneData.allImportImgs) {
      console.log('fileTypeId', fileTypeId)
      const read = await zip.file(`imgs/${fileTypeId}`);
      if (!read) continue
      const blob = await read.async('blob');
      const file = new File([blob], fileTypeId, { type: blob.type || 'application/octet-stream' })
      window.worldState.allImportImgs.push({ fileTypeId, file })
    }
  }
  try {
    initWorldLoading.value = true
    await initWorldByData(sceneData)
    initWorldLoading.value = false

    // 还原动画数据
    if (sceneData.timelineData && sceneData.timelineData.clips.length > 0) {
      // timelineData____.value = sceneData.timelineData as any
      timelineState.timelineData = sceneData.timelineData as any
    } else {
      // timelineData____.value = { duration: 30, clips: [] }
      timelineState.timelineData = { duration: 30, clips: [], activeCameraIndexTimes: [] }
    }
  } catch (error) {
    initWorldLoading.value = false
    console.error(error)
  }
  input.value = ''
  _isInitializing = false
}

// 辅助函数：获取所有实体的 entityId -> [typeKey, index] 映射
function getAllEntitiesMap(): Map<string, [string, number]> {
  const map = new Map<string, [string, number]>()
  for (const typeKey of allFileKeys) {
    const entityList = worldApi.getTypeListEntity(typeKey)
    if (entityList) {
      for (let i = 0; i < entityList.length; i++) {
        const entity = entityList[i]
        const entityId = entity.getData()?.id
        if (entityId) {
          map.set(entityId, [typeKey, i])
        }
      }
    }
  }
  return map
}

async function initWorldByData(data: fileData & {
  panOffset: Point
  zoomLevel: number
  cameraState: CameraState
  activeCameraIndex: number
  environmentConfig?: EnvironmentConfig
}) {
  const allFileTypeId = new Set()
  if (data.outFile) {
    data.outFile.forEach(v => {
      // @ts-ignore
      allFileTypeId.add(v.fileTypeId)
    })
  }
  if (data.planeGroup) {
    (data.planeGroup as PlaneGroupData[]).forEach((planeGroupItem: PlaneGroupData) => {
      if (planeGroupItem.childrenData) {
        console.log('planeGroupItem.childrenData', planeGroupItem.childrenData)
        planeGroupItem.childrenData.forEach(child => {
          if (child.type === 'outFile') {
            // @ts-ignore
            allFileTypeId.add(child.value.fileTypeId)
          }
        })
      }
    })
  }
  if (data.outFileInWall) {
    data.outFileInWall.forEach(v => {
      // @ts-ignore
      allFileTypeId.add(v.fileTypeId)
    })
  }

  const fileTypes = Array.from(allFileTypeId)

  if (fileTypes.length > 0) {
    const { data: res } = await axios.post('https://api.studying1v1.com/video/objectFileByIds', {
      ids: fileTypes
    })
    res.forEach((v: ObjOutputFileType) => {
      window.worldState.ObjFileTypes.push(v)
    })
  }

  console.log('allFileKeys', data, allFileKeys)

  for (let i = 0; i < allFileKeys.length; i++) {
    const key = allFileKeys[i]
    if (data[key] && data[key].length > 0) {
      await worldApi.add(key, data[key])
    }
  }

  canvas2DSceneManage.list[0].setPanOffset({
    x: data.panOffset.x || 0,
    y: data.panOffset.y || 0,
  })
  canvas2DSceneManage.list[0].setLevel(data.zoomLevel || 1)
  if (data.cameraState) {
    cameraStateCenter.value = data.cameraState
  }
  if (data.activeCameraIndex !== undefined) {
    await changeCamera2(data.activeCameraIndex)
  }
  if (data.environmentConfig) {
    worldApi.setEnvironMent(data.environmentConfig)
  }
}

let reRender3DTimer: ReturnType<typeof setTimeout> | null = null
function reRender3D() {
  if (reRender3DTimer) clearTimeout(reRender3DTimer)
  reRender3DTimer = setTimeout(() => {
    reRender3DTimer = null
    console.log('xxxxxx')
    canvas3DRefCenter.value?.reRender()
    canvas3DRef2.value?.reRender()
  }, 200)
}

const handleContextMenu = (point: {
  e: MouseEvent,
  x: number,
  y: number,
}) => {
  const canvas = canvas2DSceneManage.list[0].canvasList[0]
  if (!canvas) return

  const screenX = point.x
  const screenY = point.y
  const { angleY } = worldApi.getData();
  const dx = screenX - canvas2DSceneManage.list[0].panOffset.x
  const dy = screenY - canvas2DSceneManage.list[0].panOffset.y
  const cos = Math.cos(angleY * -1)
  const sin = Math.sin(angleY * -1)
  const xInWorld = (dx * cos + dy * sin) / canvas2DSceneManage.list[0].level
  const yInWorld = (-dx * sin + dy * cos) / canvas2DSceneManage.list[0].level
  let xInGroup = xInWorld;
  let yInGroup = yInWorld;
  // 先平移，再旋转，再缩放
  if (window.globalEditGroup !== worldApi) {
    const { x: groupX, y: groupY, angleY: groupAngle } = window.globalEditGroup.getData()
    const dx2 = xInWorld - groupX
    const dy2 = yInWorld - groupY
    const cosGroup = Math.cos(groupAngle * -1)
    const sinGroup = Math.sin(groupAngle * -1)
    xInGroup = dx2 * cosGroup + dy2 * sinGroup
    yInGroup = -dx2 * sinGroup + dy2 * cosGroup
  }

  editPropConfigInfo.value = []
  editPropInputInfo.value = {}
  editPropTypeIndex.value = -1
  const sortAllFileKeys = ([...allFileKeys]).reverse();

  for (let i = 0; i < sortAllFileKeys.length; i++) {
    const type = sortAllFileKeys[i]
    if (sortAllFileKeys.includes(type)) {
      if (!window.globalEditGroup.getTypeListEntity(type)) {
        continue
      }
      for (let j = 0; j < window.globalEditGroup.getTypeObjectsData(type).length; j++) {
        const api: BaseEntityClass<any> = window.globalEditGroup.getTypeListEntity(type)[j]
        const snapPoint = api.matchHandelInfo(xInGroup, yInGroup)
        if (snapPoint) {
          menuEntity = api
          menuEntiryHandelInfo = snapPoint;
          const data = api.getData()
          if (data.isLocked) {
            message.warning(t('scene.lockedObjWarn'), { position: 'top-center' })
            continue
          }
          api.editPropConfig(snapPoint, (propConfig, callback) => {
            const data = api.getData()
            console.log('dist', propConfig)
            const contextMenuX = point.e.clientX
            const contextMenuY = point.e.clientY
            editSnapPoint.value = snapPoint
            editPropTypeKey.value = type
            editPropTypeIndex.value = j
            const modifyConfig: editItem[] = [...propConfig];
            // modifyConfig.push({
            //   id: 'isHidden',
            //   label: '是否暂时隐藏3D模型',
            //   dataType: 'boolean',
            //   value: data.isHidden || false,
            // })
            if (api instanceof PointEntityClass) {
              modifyConfig.push({
                id: 'tipGroup',
                label: t('edit.messageLabel'),
                dataType: 'title',
              })
              modifyConfig.push({
                id: 'tip',
                label: t('edit.messageLabel'),
                dataType: 'string',
                value: data.tip || '',
              })
              modifyConfig.push({
                id: 'tipFontSize',
                label: t('edit.messageFontSize'),
                dataType: 'number',
                min: 1,
                max: 120,
                step: 1,
                value: data.tipFontSize || 96,
              })
            }
            if (timelineState.isPlaying) {
              editPropConfigInfo.value = modifyConfig.filter(v => {
                return api.canEditAnimationDataColumn().includes(v.id);
              })
            } else {
              editPropConfigInfo.value = modifyConfig
            }
            const inputData: any = {}
            modifyConfig.forEach(v => {
              if (v.dataType !== 'title') {
                inputData[v.id] = v.value
              }
            })
            inputData.isLocked = data.isLocked || false
            console.log('初始化数据', inputData)
            editPropInputInfo.value = inputData;
            nextTick(() => {
              contextMenu.value = {
                visible: true,
                x: contextMenuX,
                y: contextMenuY,
                // @ts-ignore
                type,
                index: j
              }
              window.editPropEntity = api;
              editPropConfigEditCallback = (val: any) => {
                const changeData: any = {};
                const data = api.getData();// 这个一定不要用上面的data，而是每次都要重新getData。
                Object.keys(val).forEach(key => {
                  if (!['isHidden', 'isLocked'].includes(key) && typeof val[key] !== 'function') {
                    if (JSON.stringify(val[key]) !== JSON.stringify(data[key])) {
                      changeData[key] = val[key];
                    }
                  }
                })
                callback(changeData)
              }
              nextTick(() => {
                const height = document.querySelector('.context-menu')?.clientHeight
                if (height && contextMenu.value) {
                  if (point.e.clientY + height > window.outerHeight) {
                    contextMenu.value.y = window.outerHeight - height - 5
                  }
                }
              })
            })
          }, () => {
            contextMenu.value = null
          })
          return;
        }
      }
    }
  }
  contextMenu.value = null
}

let editPropConfigEditCallback = (val: any) => {
  console.log(val)
}

const deleteContextMenuEntity = () => {
  if (!contextMenu.value) return

  const type = contextMenu.value.type
  if (contextMenu.value.index !== undefined) {
    // 获取实体的 entityId
    const entityList = worldApi.getTypeListEntity(type)
    const entity = entityList?.[contextMenu.value.index]
    const entityId = entity?.getData()?.id

    // 删除实体
    window.globalEditGroup.delete(type, contextMenu.value.index)

    // 从 timelineData 中移除对应的动画数据
    if (entityId) {
      // timelineData____.value.clips = timelineData____.value.clips.filter(
      //   clip => clip.entityId !== entityId
      // )
      // timelineData____.value = { ...timelineData____.value }

      timelineState.timelineData = {
        ...timelineState.timelineData,
        clips: timelineState.timelineData.clips.filter(
          clip => clip.entityId !== entityId
        )
      }
    }
  }
  contextMenu.value = null
}

const clearDrawing = () => {
  if (confirm(t('scene.clearConfirm'))) {
    worldApi.clearAll();
    activeToolsIndex.value = -1
  }
}

const handleLogin = async (email: string, password: string) => {
  console.log('Login attempt:', email, password)
  showLogin.value = false
  const isLoggedIn = await initUserInfo()
  if (isLoggedIn) {
    initScene()
    if (!store.state.main.userInfo.getJoinGroupMoney) {
      showCommunityBubble.value = true
    }
  }
}

const handleLoginClose = () => {
  if (sceneInited.value) {
    showLogin.value = false
  }
  // 未登录时不允许关闭登录弹窗
}

const initUserInfo = async (): Promise<boolean> => {
  try {
    const res = await request.get('/video/user/info')
    console.log(res)
    if (res.status === 200 && res.data) {
      store.dispatch('main/setUserInfo', res.data)
      return true
    }
    store.dispatch('main/setUserInfo', null)
    return false
  } catch {
    store.dispatch('main/setUserInfo', null)
    return false
  }
}

const dragSplitIndex = ref(0)
const startSplit = (index: number) => {
  dragSplitIndex.value = index
  isSplitting.value = true
  document.body.style.cursor = 'col-resize'
}

const handleMouseMoveSplit = (e: MouseEvent) => {
  if (!isSplitting.value) return

  const containerWidth = window.innerWidth

  const mousePositionPer = e.clientX / containerWidth
  if (dragSplitIndex.value === 1) {
    const panel1StartWidth = panel1SplitWidthPer.value;
    const panel2StartWidth = panel2SplitWidthPer.value;
    panel1SplitWidthPer.value = mousePositionPer
    panel2SplitWidthPer.value = panel2StartWidth - (mousePositionPer - panel1StartWidth)
  } else if (dragSplitIndex.value === 2) {
    const panel1StartWidth = panel1SplitWidthPer.value;
    const panel2StartWidth = panel2SplitWidthPer.value;
    panel2SplitWidthPer.value = panel2StartWidth - ((panel2StartWidth + panel1StartWidth) - mousePositionPer)
  }
}

const handleMouseUpSplit = () => {
  if (isSplitting.value) {
    isSplitting.value = false
    document.body.style.cursor = 'default'
    updateCanvasSize()
  }
}

const startSplitTimeLine = () => {
  isSplitTimeLine.value = true
  document.body.style.cursor = 'row-resize'
}
const handleMouseMoveTimeLine = (e: MouseEvent) => {
  if (!isSplitTimeLine.value) return
  const containerHeight = window.innerHeight
  // console.log('ddddd', containerHeight, e.clientY)
  const minHeight = 20;
  const mousePositionPer = Math.min(Math.max(containerHeight - e.clientY, minHeight), maxTimeHeight)
  timeHeight.value = mousePositionPer
}
const handleMouseUpTimeLine = () => {
  if (isSplitTimeLine.value) {
    isSplitTimeLine.value = false
    document.body.style.cursor = 'default'
    updateCanvasSize()
  }
}

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMoveSplit)
  window.removeEventListener('mouseup', handleMouseUpSplit)
  window.removeEventListener('mousemove', handleMouseMoveTimeLine)
  window.removeEventListener('mouseup', handleMouseUpTimeLine)
})

watch(() => editPropInputInfo.value, () => {
  if (contextMenu.value?.visible) {
    editPropConfigEditCallback(editPropInputInfo.value)
  }
}, {
  deep: true
})
watch(() => editMode.value, () => {
  function update(activeIndex: number) {
    cameraRightState.value = allCamera.value[activeIndex]
    const allCameraTypeKey = ['camera', 'directionCamera'];
    const allTypesCameraObjList: PointEntityClass<PointObjData>[] = []
    allCameraTypeKey.forEach(typeKey => {
      if (worldApi.getTypeListEntity(typeKey)) {
        worldApi.getTypeListEntity(typeKey).forEach(item => {
          if (item instanceof PointEntityClass && item.realyCamera) {
            allTypesCameraObjList.push(item);
          }
        })
      }
    })
    if (allTypesCameraObjList[activeIndex] && allTypesCameraObjList[activeIndex].realyCamera) {
      rightPanelCamera.value = allTypesCameraObjList[activeIndex].realyCamera
    }
  }
  if (editMode.value === 'scene') {
    update(activeCameraIndexOfWorldState.value)
  } else {
    activeCameraIndexOfTimeline.value = timelineState.getAnimationCameraIndexAtCurrentTime();
    if (allCamera.value[activeCameraIndexOfTimeline.value]) {
      update(activeCameraIndexOfTimeline.value)
    }
  }
})

function exportImage() {
  window.gtag('event', 'exportImageClick')
  exportCustomWidth.value = ''
  showExportImageModal.value = true
}

function doExportImage(width?: number) {
  // 720 及以下为免费，1080/2048 及自定义宽度需专业版
  if (width && width > 720 && !isVip.value) {
    showExportImageModal.value = false
    showVipModal()
    return
  }
  showExportImageModal.value = false
  if (canvas3DRef2.value) {
    const canvas = canvas3DRef2.value
    canvas.exportImage(width)
  }
}

function doExportCustomImage() {
  if (!isVip.value) {
    showVipModal()
    return
  }
  const width = parseInt(exportCustomWidth.value, 10)
  if (!width || width <= 0) return
  doExportImage(width)
}

function chooseDemo(id: number) {
  demoIniting.value = true
  axios.get('https://api.studying1v1.com/video/scene/demo/' + id).then(res => {
    console.log('res.data----', res.data.json)
    const initDefaultFile = res.data.json

    worldApi.clearAll();
    activeToolsIndex.value = -1

    initWorldByData(initDefaultFile).finally(() => {
      showDemos.value = false
      demoIniting.value = false
    })
  })
}

// 拖拽上传相关方法
const onDragOver = () => {
  isDragOver.value = true
}

const onDragLeave = (e: DragEvent) => {
  const target = e.currentTarget as HTMLElement
  if (!target.contains(e.relatedTarget as Node)) {
    isDragOver.value = false
  }
}

// 导入外部模型
async function importOutObj2(file: File) {
  importOutObj(file, async (object, file, type, scaleFactor, position) => {
    // 保存待导入数据，显示二次确认弹窗
    pendingImportData.value = {
      object,
      file,
      type,
      scaleFactor,
      position,
    }
    showImportModelConfirm.value = true
  })
}

// 模型导入确认
const handleImportModelConfirm = () => {
  const { object, file, type, scaleFactor, position } = pendingImportData.value
  if (object && file) {
    handleLoadedObject(file, type, scaleFactor, position)
  }
}

const onDrop = async (e: DragEvent) => {
  isDragOver.value = false

  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  const file = files[0]
  importOutObj2(file)
}

function logout() {
  if (confirm(t('scene.logoutConfirm'))) {
    store.dispatch('main/setUserInfo', null)
    localStorage.removeItem('token')
    sceneInited.value = false
    showLogin.value = true
  }
}

function changeObjTypeSelect(type: string, baseObj: BaseEntityClass<any>) {
  activeToolsIndex.value = -1
  if (window.globalEditGroup.insertTempObj) {
    window.globalEditGroup.insertTempObj.beforeRemove()
    window.globalEditGroup.insertTempObj = null
  }
  if (allFileKeys.includes(type as any)) {
    window.globalEditGroup.insertTempObj = baseObj;

    (() => {
      if (window.globalEditGroup.insertTempObj instanceof PointEntityClass) {
        window.scene2D.matchHandelObj = window.globalEditGroup.insertTempObj
        const handle = window.globalEditGroup.insertTempObj.matchHandelInfo(0, 0)
        // const handle = {
        //   id: window.globalEditGroup.insertTempObj.getData().id, // 对象ID
        //   type: window.globalEditGroup.insertTempObj.type,
        //   index: 0,
        //   dist: 0,
        // };
        window.scene2D.matchedHandelInfo = handle;
        window.scene2D.matchHandelStartPoint = { x: 0, y: 0 }
      }
    })();
    currentTool.value = type
  }
}

async function copyEntity() {
  if (menuEntity) {
    const type = menuEntity.type
    const values = JSON.parse(JSON.stringify(menuEntity.getData()));
    values.id = Date.now().toString()
    const apiList = await window.globalEditGroup.add(type, [values])
    canvas2DSceneManage.list[0].beCopyEntity = apiList[0]
    if (menuEntity && menuEntiryHandelInfo) {
      if (menuEntity instanceof LineEntityClass) {
        const { points } = (menuEntity as LineEntityClass<Point, LineObjData<Point>>).getData()
        const { index } = menuEntiryHandelInfo
        if (index % 2 === 0) {
          // 拖动的是点
          canvas2DSceneManage.list[0].beCopyEntityHandelInfo = {
            ...menuEntiryHandelInfo,
            x: points[index / 2].x,
            y: points[index / 2].y,
          };
        } else if (index % 2 === 1) {
          canvas2DSceneManage.list[0].beCopyEntityHandelInfo = {
            ...menuEntiryHandelInfo,
            x: points[(index - 1) / 2].x,
            y: points[(index - 1) / 2].y,
          };
        }
      } else if (menuEntity instanceof PointEntityClass) {
        canvas2DSceneManage.list[0].beCopyEntityHandelInfo = {
          ...menuEntiryHandelInfo,
          x: values.x,
          y: values.y,
        };
      }
    }
    contextMenu.value = null
    currentTool.value = 'drag'
  }
}
async function moveToGroup(id: string) {
  if (!contextMenu.value) return
  if (!menuEntity) return
  const group: PlaneGroupEntity = worldApi.getTypeListEntity('planeGroup').find((entity) => entity.getData().id === id) as PlaneGroupEntity;
  console.log('group', group)

  const type = menuEntity.type
  const values = JSON.parse(JSON.stringify(menuEntity.getData()));
  const boundingBoxData = menuEntity.boundingBoxData
  const groupData = group.getData()
  values.id = Date.now().toString()
  values.x = values.x - groupData.x
  values.y = values.y - groupData.y
  values.z = values.z - groupData.z
  if (boundingBoxData) {
    if (values.x - boundingBoxData[0].x / 2 < groupData.width / -2) {
      values.x = groupData.width / -2 + boundingBoxData[0].x / 2
    } else if (values.x + boundingBoxData[0].x / 2 > groupData.width / 2) {
      values.x = groupData.width / 2 - boundingBoxData[0].x / 2
    }
    if (values.y - boundingBoxData[0].z / 2 < groupData.height / -2) {
      values.y = groupData.height / -2 + boundingBoxData[0].z / 2;
    } else if (values.y + boundingBoxData[0].z / 2 > groupData.height / 2) {
      values.y = groupData.height / 2 - boundingBoxData[0].z / 2
    }
  }
  await group.add(type, [values])
  menuEntity.beforeRemove()
  window.globalEditGroup.delete(type, contextMenu.value.index)
  contextMenu.value = null
}
function changeGlobalEditGroup() {
  if (menuEntity instanceof PlaneGroupEntity) {
    window.globalEditGroup = menuEntity
    showGroupExit.value = true;
    if (window.globalEditGroup instanceof PlaneGroupEntity) {
      window.globalEditGroup.isSetGlobalEditingGroup = true
      canvas2DSceneManage.renderPreview()
    }
  }
  contextMenu.value = null
}
function showAiPic() {
  window.gtag('event', 'showAiPicClick')
  if (canvas3DRef2.value) {
    const imageData = canvas3DRef2.value.getImageData()
    const initialImage = new Image()
    initialImage.src = imageData
    initialImage.onload = () => {
      aiPicInitialImage.value = imageData
      aiPicSize.value = {
        width: initialImage.width,
        height: initialImage.height,
      }
      isShowAiPic.value = true
    }
  }
}

function handlePaySuccess() {
  payModalIsShow.value = false
  initUserInfo()
}

function handleVipPaySuccess() {
  vipModalIsShow.value = false
  initUserInfo()
}

function groupExit() {
  // 关闭悬浮的箭头
  const allBoundingBox = window.globalEditGroup.boundingBoxList()
  allBoundingBox.forEach((item) => {
    item.visible = false
  })
  const allMoveZBox = window.globalEditGroup.moveXYZBoxList()
  allMoveZBox.forEach((item) => {
    // @ts-ignore
    const entity = item.children[0].entity as BaseEntityClass<any>
    if (entity instanceof PointEntityClass) {
      entity.all3DActionHandel.visible = false
    }
  })
  if (window.globalEditGroup instanceof PlaneGroupEntity) {
    window.globalEditGroup.isSetGlobalEditingGroup = false
  }
  window.globalEditGroup = worldApi
  showGroupExit.value = false;
  canvas2DSceneManage.renderPreview()
  if (window.globalEditGroup.insertTempObj) {
    window.globalEditGroup.insertTempObj.beforeRemove()
    window.globalEditGroup.insertTempObj = null
  }
}

function handleAddAnimation(data: { typeKey: string; modelValue: Record<string, any> }) {
  const { typeKey } = data

  const entityList = worldApi.getTypeListEntity(typeKey)
  if (!entityList || !contextMenu.value) return

  const entityIndex = contextMenu.value.index
  const entity = entityList[entityIndex]
  if (!entity || entity.meshGroup.children.length === 0) return

  const entityData = entity.getData()
  const entityId = entityData.id

  const clipCount = timelineState.timelineData.clips.length
  const startTime = clipCount * 3
  const endTime = startTime + 10

  const newClip = {
    clipId: generateClipId(),
    entityId,
    startTime,
    endTime,
    isFold: false,
    columns: []
  }

  // timelineData____.value.clips.push(newClip)
  // timelineData____.value = { ...timelineData____.value }
  const clips = [...timelineState.timelineData.clips];
  clips.push(newClip)
  timelineState.timelineData = {
    ...timelineState.timelineData,
    clips,
  }
  // timelineState.timelineData.clips.push(newClip);
  contextMenu.value = null
}
function showLoginDialog() {
  showLogin.value = true
  window.gtag('event', 'showLoginDialog')
}
function showPayModal() {
  window.gtag('event', 'clickBuyCoinButton')
  payModalIsShow.value = true
}
function showVipModal() {
  window.gtag('event', 'showVipModal')
  window.gtag('event', 'double11CtaClickAdmin')
  vipModalIsShow.value = true;
}
function openCommunityModal() {
  window.gtag('event', 'editorCommunityClick')
  showGroupQrModal.value = true;
}
function LockObj(value: boolean) {
  menuEntity?.setData({
    isLocked: value,
  })
}
window.showLoginDialog = showLoginDialog;
</script>

<style scoped lang="less">
.map2d-app {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.headTools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #0B0D0F;
  padding-right: 8px;
  height: 44px;

  .toolbar {
    display: flex;
    padding: 0;
    width: auto;
    background-color: transparent;

    .icon {
      width: 30px;
      height: 30px;
      margin-right: 8px;
      margin-left: 8px;
    }

    .brand-name {
      color: #F7F7F5;
      font-size: 16px;
      font-weight: 600;
      margin-right: 16px;
      white-space: nowrap;
    }

    .toolbar-item {

      button {
        padding: 4px 8px;
        border: none;
        color: #F7F7F5;
        border-radius: 4px;
        background: transparent;
        cursor: pointer;
        font-size: 16px;
        transition: all 0.3s;
      }

      .list {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
      }
    }

    &.right {
      .toolbar-item {
        .list {
          left: auto;
          right: 0;
        }
      }
    }
  }

  .userInfo {
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;

    .email {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.4);
      white-space: nowrap;
    }

    .money {
      display: flex;
      align-items: center;
      margin-left: 8px;
      gap: 8px;
      padding: 4px 11px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 3px;
      cursor: pointer;
      color: rgba(255, 255, 255, 0.9);
      font-family: inherit;

      .tip {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.4);
        letter-spacing: 0.02em;
      }

      >img {
        height: 18px;
      }
    }

    .vipBadgeTop {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0 4px;
      padding: 1px 6px;
      font-size: 11px;
      font-weight: bold;
      border-radius: 3px;
      background: linear-gradient(135deg, #ffd66b 0%, #d4a74a 100%);
      color: #5c3d00;
      box-shadow: 0 1px 3px rgba(212, 167, 74, 0.4);
      letter-spacing: 0.5px;
    }
  }

  // ========== 新版下拉菜单布局 ==========

  .accSection {
    padding: 12px 16px;
    display: flex;
    gap: 11px;
    align-items: center;

    .userIcon {
      color: #635bff;
      background: #635bff1a;
      border: 1px solid #635bff38;
      border-radius: 5px;
      flex-shrink: 0;
      place-items: center;
      width: 36px;
      height: 36px;
      font-size: 13px;
      font-weight: 700;
      display: grid;
    }

    .accLabel {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: #888;
      text-transform: uppercase;
    }

    .accEmail {
      margin-top: 2px;
      font-size: 14px;
      font-weight: bold;
      color: #0b0d0f;
    }

    .accountType {
      color: #555960;
      background: #f0f0ee;
      border: 1px solid #d8d8d5;
      border-radius: 3px;
      padding: 3px 7px;
      font-size: 9px;
      font-weight: 700;

      &.vip {
        color: #635bff;
        background: #635bff1a;
        border: 1px solid #635bff40;
      }
    }
  }

  .divider {
    height: 1px;
    background-color: #f0f0f0;
  }

  .creditsSection {
    padding: 10px 16px;
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;

    .left {
      flex-grow: 1;
    }

    .creditsRow {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .creditsLabel {
        color: #686b70;
        font-size: 9px;
        font-weight: 600;
      }
    }

    .creditsNumber {
      margin-top: 4px;
      display: flex;
      align-items: baseline;
      gap: 4px;

      .num {
        font-size: 32px;
        font-weight: 700;
        color: #17181a;
        line-height: 1;
      }

      .unit {
        font-size: 14px;
        color: #888;
      }
    }

    .creditsBuy {
      color: #635bff;
      cursor: pointer;
      color: #635bff;
      height: 30px;
      font: inherit;
      cursor: pointer;
      background: #635bff12;
      border: 1px solid #635bff38;
      border-radius: 3px;
      padding: 0 10px;
      font-size: 11px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .vipCard {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid #e8e8e8;
    background: #635bff;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border-color: #f0d88a;
    }

    .vipCardLeft {
      .vipCardTitle {
        font-size: 12px;
        font-weight: bold;
        color: white;
      }

      .vipCardSub {
        margin-top: 2px;
        font-size: 10px;
        color: #ffffffb8;
      }
    }

    .vipCardRight {
      display: flex;
      align-items: baseline;

      .vipCardPrice {
        font-size: 18px;
        font-weight: bold;
        color: white;
      }

      .vipCardUnit {
        font-size: 12px;
        color: white;
        margin-left: 2px;
      }
    }
  }

  .logoutItem {
    padding: 10px 16px;
    font-size: 13px;
    background-color: #f7f7f5;
    color: #e74c3c;
    cursor: pointer;
    border-top: 1px solid #f0f0f0;

    &:hover {
      background-color: #fdecea;
    }
  }
}

// .double11-top-banner {
//   height: 34px;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   background-color: #F7F7F5;
//   padding: 0 20px;
//   border-bottom: 1px solid #E8E8E5;
//   font-size: 13px;
//   gap: 14px;
//   flex-wrap: nowrap;
//   position: relative;

//   .banner-tag {
//     color: #5b5bd6;
//     font-weight: 600;
//     white-space: nowrap;
//     flex-shrink: 0;
//   }

//   .banner-title {
//     color: #222;
//     font-weight: 700;
//     white-space: nowrap;
//   }

//   .banner-date {
//     color: #999;
//     font-size: 12px;
//     white-space: nowrap;
//     flex-shrink: 0;
//   }

//   .banner-cta {
//     color: #5b5bd6;
//     font-weight: 600;
//     cursor: pointer;
//     white-space: nowrap;
//     flex-shrink: 0;

//     &:hover {
//       text-decoration: underline;
//     }
//   }

//   .banner-close {
//     position: absolute;
//     top: 0;
//     right: 0;
//     // margin-left: auto;
//     width: 35px;
//     height: 35px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     color: #999;
//     font-size: 16px;
//     cursor: pointer;
//     border-radius: 4px;
//     flex-shrink: 0;
//     line-height: 1;

//     &:hover {
//       color: #333;
//       background: rgba(0, 0, 0, 0.06);
//     }
//   }
// }

.community-bubble {
  position: fixed;
  right: 18px;
  top: 94px;
  z-index: 160;
  width: 268px;
  padding: 13px 14px;
  background: rgb(255, 255, 255);
  border: 1px solid rgb(232, 232, 229);
  border-radius: 5px;
  box-shadow: rgba(0, 0, 0, 0.08) 0px 8px 24px;

  .community-bubble-close {
    position: absolute;
    top: 7px;
    right: 8px;
    border: none;
    background: none;
    color: rgb(154, 157, 162);
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    line-height: 1;

    &:hover {
      color: rgb(80, 82, 88);
    }
  }

  .community-bubble-header {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 6px;
  }

  .community-bubble-title {
    font-size: 12px;
    font-weight: 600;
    color: rgb(23, 24, 26);
  }

  .community-bubble-desc {
    font-size: 10px;
    line-height: 1.55;
    color: rgb(104, 107, 112);
    padding-right: 8px;
  }

  .community-bubble-cta {
    margin-top: 8px;
    padding: 0;
    border: none;
    background: none;
    color: rgb(99, 91, 255);
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;

    &:hover {
      text-decoration: underline;
    }
  }

  .community-bubble-reward {
    margin-left: 8px;
    font-size: 9px;
    color: rgb(154, 157, 162);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.map2d-container {
  display: flex;
  width: 100vw;
  flex: 1;
  overflow: hidden;
  position: relative;
}

// .timeLine {
//   // background-color: blue;
// }

.toolbar {
  display: flex;
  padding: 4px 8px;
  align-items: center;
  background: #F7F7F5;
  gap: 8px;
  height: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;

  button {
    color: #17181A;
  }

  .toolbar-item {
    position: relative;

    .list {
      position: absolute;
      top: 100%;
      width: 160px;
      left: 0;
      background: white;
      border: 1px solid #d9d9d9;
      box-sizing: border-box;
      border-radius: 8px;
      padding: 8px 0;
      z-index: 1000;
      max-height: 80vh;

      &.user {
        width: 300px;
        padding: 0;
        overflow: hidden;
      }

      // overflow: auto;

      .typeItemContent {
        position: relative;

        &:hover {
          .typeName {
            background-color: #1890ff;
            color: white;
            font-weight: bold;
            position: relative;

            &::after {
              color: white;
            }
          }

          .childItemList {
            display: block;
          }
        }

        .typeName {
          padding: 4px 0;
          cursor: default;
          text-align: center;
          color: #2c3e50;

          &::after {
            content: '';
            background-image: url('../assets/right.svg');
            background-size: cover;
            background-position: center;
            position: absolute;
            height: 100%;
            line-height: 22px;
            top: 10px;
            right: 4px;
            width: 10px;
            height: 10px;
            opacity: 0.7;
            color: black;
            font-size: 12px;
            border-radius: 50%;
          }
        }

        .childItemList {
          position: absolute;
          display: none;
          top: -8px;
          left: 100%;
          width: 180px;
          background: white;
          border: 1px solid #d9d9d9;
          box-sizing: border-box;
          border-radius: 8px;
          padding: 7px 0;
          z-index: 1001;

          .childItem {
            border-bottom: 1px solid #f1f1f1;
            margin: 0 8px;

            &:last-child {
              border-bottom: none;
            }

            &:hover {
              background-color: #1890ff;
              color: white;
              font-weight: bold;

              .desc {
                color: white;
              }
            }

            .desc {
              font-size: 14px;
              color: #666;
            }
          }
        }
      }

      .childItem {
        padding: 4px 0;
        cursor: default;
        text-align: center;
        color: #2c3e50;

        &:hover,
        &.active {
          background-color: #635bff;
          color: white;
        }
      }

      .splitLine {
        width: 100%;
        height: 1px;
        margin: 8px 0;
        background-color: #d9d9d9;
      }
    }
  }
}

button {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: #e4e6eb;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s;
  flex-shrink: 0;
}

.toolbar button:hover {
  background: #d9d9d9;
}

.toolbar button.active {
  background: #1890ff;
  color: white;
}

.lang-switch-btn {
  padding: 4px 10px;
  min-width: 30px;
  font-size: 14px;
  font-weight: 600;
  color: #17181A;
  color: white;
  border: solid 1px white;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  margin-right: 4px;
}

.lang-switch-btn:hover {
  background: #d9d9d983;
}

.canvas-container {
  flex-grow: 1;
  width: 100%;
  // padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;

  .protractor {
    position: absolute;
    pointer-events: none;
    width: 50%;
    z-index: 1000;
    transform: translate(-50%, -50%);
  }

  .showGroupExit {
    position: absolute;
    top: 0;
    right: 0;
    padding: 8px;
    background-color: white;

    .showGroupExitButton {
      padding: 4px 8px;
      border: none;
      border-radius: 4px;
      background: #e4e6eb;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s;
      flex-shrink: 0;

      &:hover {
        background: #d9d9d9;
      }
    }
  }
}

.drawing-canvas {
  cursor: crosshair;
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;

  &.fixed {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 100;
  }
}

.left-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;

  // overflow: hidden; // 不能添加overflow: hidden;不然添加弹窗向右展开二级，被隐藏
  .toolbar {
    overflow-x: visible;// 不能auto哦，如果是auto，则新增的下拉框不见了。

    &::-webkit-scrollbar {
      display: none;
    }

    -ms-overflow-style: none;
    scrollbar-width: none;
  }
}

.scene-panel {
  transition: width 0.1s ease;
  height: 100%;
  background: #f0f2f5;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  display: flex;

  .tools {
    left: 0;
    top: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
    padding: 4px;
    background-color: #F7F7F5;
    height: 40px;
  }

  .buttons {
    display: flex;

    >button {
      margin-left: 4px;
      color: #17181A;
    }
  }
}

.center-panel-content {
  // padding: 8px;
  width: 100%;
  flex-grow: 1;
  overflow: hidden;
  box-sizing: border-box;
}

.right-panel-content {
  padding: 8px;
  width: 100%;
  flex-grow: 1;
  overflow: hidden;
  box-sizing: border-box;

  .noCamera {
    font-size: 14px;
    color: #ff4d4f;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }
}

.split-bar {
  width: 4px;
  background: #0B0D0F;
  cursor: col-resize;
  transition: background 0.2s;
  z-index: 100;

  &:hover {
    background: #1890ff;
  }
}

.editMode {
  padding: 6px 12px;
  margin-left: 48px;

  .timeLineTitle {
    display: flex;
    background: #e4e6eb;
    border-radius: 12px;
    padding: 4px;

    button {
      padding: 2px 12px;
      border: none;
      border-radius: 10px;
      background: transparent;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s;
      flex-shrink: 0;
      margin-right: 0;
      color: #8a8f99;
      display: flex;
      align-items: center;

      &:not(:last-child) {
        margin-right: 4px;
      }

      &.active {
        background: #fff;
        color: #1a1a1a;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      }
    }
  }
}

.timeLine {
  .split-bar-x {
    height: 4px;
    background: #141b44;
    cursor: row-resize;
    transition: background 0.2s;
    z-index: 100;

    &:hover {
      background: #1890ff;
    }
  }
}

.left-panel {
  transition: width 0.1s ease;
}

.cameraList {
  display: flex;
  flex-grow: 1;

  .cameraItem {
    border: solid 1px black;
    width: 28px;
    height: 28px;
    line-height: 30px;
    text-align: center;
    border-radius: 4px;
    margin-left: 4px;
    cursor: pointer;

    &:hover {
      background-color: #f5f5f5;
    }

    &.active {
      background-color: rgb(99, 91, 255);
      border: solid 1px rgb(99, 91, 255);
      color: white;
    }
  }
}

.exportImageModal {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #00000094;
  z-index: 1000;

  .exportImageModalInner {
    width: 420px;
    max-width: 90vw;
    border: 1px solid #d9d9d9;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    background-color: #F7F7F5;
    padding: 24px 20px 20px;
    box-sizing: border-box;
    position: relative;

    .closeBtn {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 20px;
      height: 20px;
      padding: 6px;
      cursor: pointer;

      img {
        height: 100%;
      }
    }

    .title {
      font-size: 20px;
      color: #17181A;
      margin-bottom: 16px;
      text-align: center;
    }

    .exportSizeList {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .exportSizeItem {
      position: relative;
      padding: 18px 8px;
      border: 1px solid #d9d9d9;
      border-radius: 8px;
      background: #fff;
      text-align: center;
      cursor: pointer;
      transition: border-color 0.15s, box-shadow 0.15s;

      &:hover {
        border-color: #888;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
      }

      .sizeLabel {
        font-size: 20px;
        font-weight: bold;
        color: #17181A;
      }

      .sizeDesc {
        font-size: 12px;
        color: #999;
        margin-top: 4px;
      }

      .customInput {
        flex: 1;
        height: 34px;
        padding: 0 10px;
        border: 1px solid #d9d9d9;
        border-radius: 6px;
        font-size: 14px;
        box-sizing: border-box;
        outline: none;

        &:focus {
          border-color: #888;
        }
      }

      .customExportBtn {
        height: 34px;
        padding: 0 16px;
        margin-left: 8px;
        border: none;
        border-radius: 6px;
        background: #17181A;
        color: #fff;
        font-size: 14px;
        cursor: pointer;

        &:hover {
          opacity: 0.85;
        }
      }
    }

    .proBadge {
      position: absolute;
      top: 6px;
      right: 6px;
      font-size: 10px;
      line-height: 1;
      padding: 3px 5px;
      border-radius: 3px;
      color: #fff;
      background: linear-gradient(135deg, #f0c040, #e8a317);
      white-space: nowrap;
    }
  }
}

.allDemosContent {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #00000094;
  z-index: 1000;

  .allDemosContentInner {
    margin: 0 auto;
    border: 1px solid #d9d9d9;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    background-color: #F7F7F5;
    padding: 16px;
    box-sizing: border-box;
    position: relative;
    max-height: 80vh;
    overflow: auto;

    .title {
      font-size: 22px;
      line-height: 40px;
      color: #17181A;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon {
        width: 54px;
        margin-right: 8px;
        border-radius: 4px;
      }

      .p {
        font-weight: bold;
        color: black;
      }
    }

    .closeBtn {
      position: absolute;
      top: 16px;
      right: 16px;
      width: 24px;
      height: 24px;
      padding: 8px;
      cursor: pointer;

      img {
        height: 100%;
      }
    }

    .demoList {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;

      .loading {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        font-size: 16px;
        color: #666;
        display: flex;
        background: #00000038;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 36px;
        cursor: default;
      }
    }

    @media (min-width: 680px) {
      .demoList {
        grid-template-columns: repeat(3, 1fr);
        /* 对应4列宽度 */
      }
    }

    /* ≥1000px 时，一行4个 */
    @media (min-width: 1000px) {
      .demoList {
        grid-template-columns: repeat(4, 1fr);
        /* 对应4列宽度 */
      }
    }

    .demoItem {
      width: 200px;
      height: 223px;
      cursor: default;
      font-size: 16px;
      color: #666;
      border: 1px solid #d9d9d9;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;
      box-sizing: border-box;
      text-align: center;
      position: relative;

      .demoItemName {
        padding: 0 8px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .demoItemTime {
        font-size: 12px;
        color: #404040;
        margin-top: 2px;
        position: absolute;
        bottom: 0;
        background: #ffffff73;
        width: 100%;
        padding: 8px 4px;
      }

      >img {
        width: 100%;
      }
    }
  }
}

.globalLoading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  font-size: 16px;
  color: #666;
  display: flex;
  background: #00000038;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 36px;
  cursor: default;
}

// 新场景命名覆层
.newSceneModal {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #00000094;
  z-index: 1000;

  .newSceneModalInner {
    width: 360px;
    max-width: 90vw;
    border: 1px solid #d9d9d9;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    background-color: #F7F7F5;
    padding: 24px 20px 20px;
    box-sizing: border-box;

    .title {
      font-size: 18px;
      color: #17181A;
      margin-bottom: 16px;
      text-align: center;
      font-weight: 600;
    }

    .sceneNameInput {
      width: 100%;
      height: 36px;
      padding: 0 12px;
      border: 1px solid #d9d9d9;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
      outline: none;

      &:focus {
        border-color: #635bff;
      }
    }

    .modalButtons {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;

      button {
        padding: 6px 16px;
        border: none;
        border-radius: 6px;
        background: #e4e6eb;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s;

        &.primary {
          background: #635bff;
          color: white;

          &:hover:not(:disabled) {
            opacity: 0.85;
          }
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }
  }
}

// demo 列表中的分组标题
.demoSectionTitle {
  grid-column: 1 / -1;
  font-size: 16px;
  font-weight: 600;
  color: #17181A;
  margin: 16px 0 4px;
  padding-top: 16px;
}

.loadingContent {
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.3);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;

  .loadingIcon {
    width: 20px;
    height: 20px;
    margin-right: 8px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
}

// 关闭前保存确认弹窗
.closeConfirmModal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;

  .closeConfirmModalInner {
    background: #fff;
    border-radius: 8px;
    padding: 28px 32px;
    min-width: 360px;
    max-width: 440px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  }

  .closeConfirmTitle {
    font-size: 17px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  .closeConfirmDesc {
    font-size: 14px;
    color: #606266;
    line-height: 1.5;
    margin-bottom: 24px;
  }

  .closeConfirmButtons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;

    button {
      padding: 8px 18px;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .btn-secondary {
      background: #f4f4f5;
      color: #606266;
      border-color: #dcdfe6;

      &:hover:not(:disabled) {
        background: #ebedf0;
      }
    }

    .btn-danger {
      background: #fff;
      color: #f56c6c;
      border-color: #f56c6c;

      &:hover:not(:disabled) {
        background: #fef0f0;
      }
    }

    .btn-primary {
      background: #409eff;
      color: #fff;
      border-color: #409eff;

      &:hover:not(:disabled) {
        background: #66b1ff;
      }
    }
  }
}
</style>
