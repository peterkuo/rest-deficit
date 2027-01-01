'use strict';

/**
 * Seven Types of Rest (Saundra Dalton-Smith model) — 14-item intuitive scale
 * Positive, non-clinical self-exploration content in zh-TW, zh-CN, en, ja (others fallback to en).
 */
const REST_ORDER = ['mental', 'sensory', 'physical', 'emotional', 'social', 'creative', 'spiritual'];

const REST_ICON_PATHS = {
  physical: '<path d="M12 4a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 4Z"/><path d="M6.5 11.5c2-1.2 9-1.2 11 0"/><path d="M12 10.6v4.6l-2.6 4.3"/><path d="M12 15.2l2.6 4.3"/>',
  mental: '<circle cx="12" cy="12" r="7.5"/><path d="M9.5 10.5c.8-1.2 4.2-1.2 5 0"/><path d="M9 14.2h6"/><path d="M12 4.5V2.8"/><path d="M12 21.2v-1.7"/>',
  sensory: '<path d="M3.5 12s3.2-5 8.5-5 8.5 5 8.5 5-3.2 5-8.5 5-8.5-5-8.5-5Z"/><circle cx="12" cy="12" r="2.2"/><path d="M4.5 19.5 19.5 4.5"/>',
  creative: '<path d="M12 3.5c3.2 0 5.5 2.4 5.5 5.4 0 2-1.1 3.4-2.3 4.5-.6.6-1 1.3-1.1 2.1h-4.2c-.1-.8-.5-1.5-1.1-2.1-1.2-1.1-2.3-2.5-2.3-4.5 0-3 2.3-5.4 5.5-5.4Z"/><path d="M9.8 18.2h4.4"/><path d="M10.6 20.6h2.8"/>',
  emotional: '<path d="M12 19.5s-6.5-4.1-6.5-8.8A3.8 3.8 0 0 1 12 8.2a3.8 3.8 0 0 1 6.5 2.5c0 4.7-6.5 8.8-6.5 8.8Z"/>',
  social: '<circle cx="9" cy="9.5" r="2.5"/><circle cx="15.5" cy="10.2" r="2.1"/><path d="M4.5 18.5c.6-2.7 2.4-4 4.5-4s3.9 1.3 4.5 4"/><path d="M14.5 18.5c.4-1.9 1.6-3 3.2-3 1.1 0 2 .5 2.6 1.5"/>',
  spiritual: '<path d="M12 3.5v17"/><path d="M6.5 9.5c2.2 0 5.5-1.2 5.5-4.5 0 3.3 3.3 4.5 5.5 4.5"/><path d="M7.5 15.5c1.8 0 4.5-1 4.5-3.8 0 2.8 2.7 3.8 4.5 3.8"/>'
};

// Fixed 14-item sequence alternating across the 7 rest dimensions (2 items per dimension)
const QUESTION_MAP = [
  { id: 'q1', type: 'physical' },
  { id: 'q2', type: 'mental' },
  { id: 'q3', type: 'sensory' },
  { id: 'q4', type: 'creative' },
  { id: 'q5', type: 'emotional' },
  { id: 'q6', type: 'social' },
  { id: 'q7', type: 'spiritual' },
  { id: 'q8', type: 'physical' },
  { id: 'q9', type: 'mental' },
  { id: 'q10', type: 'sensory' },
  { id: 'q11', type: 'creative' },
  { id: 'q12', type: 'emotional' },
  { id: 'q13', type: 'social' },
  { id: 'q14', type: 'spiritual' }
];

// Realistic example scores for the Home preview card
const SAMPLE_DEFICITS = {
  sensory: 88,
  mental: 75,
  emotional: 63,
  physical: 50,
  creative: 38,
  social: 38,
  spiritual: 25
};

const REST_CONTENT = {
  'zh-TW': {
    appTitle: '休息體質處方',
    appSubtitle: '七大休息模型 · 14 題 · 約 2 分鐘',
    homeHeadline: '明明睡滿 8 小時，為什麼還是覺得累？',
    homeLead: '睡眠只能補足「生理休息」的一部分。花 2 分鐘盤點七種日常能量缺口，領取一份專屬本週的「休息體質處方籤」。',
    startBtn: '開始檢測休息體質',
    resumeBtn: '繼續上次檢測（第 {n}/14 題）',
    viewLastBtn: '查看上次處方籤',
    previewEyebrow: '處方籤預覽 · 真實範例',
    previewTitle: '本週優先補充：感官休息 · 心理休息',
    previewHint: '完成 14 題後，可檢視完整七格缺口刻度、10 分鐘充電小事，並下載 1080×1350 暖紙處方籤圖卡。',
    previewDemoBtn: '先看範例處方',
    disclaimer: '僅供自我探索與娛樂參考，非專業醫療或心理診斷。',
    quizEyebrow: '直覺作答 · 依最近兩週的真實感受',
    quizProgressLabel: '第 {n} / 14 題',
    quizSideTitle: '不用想太久，選最貼近這兩週的頻率',
    quizSideHint: '單擊選項會自動前往下一題；隨時可按「上一題」修改，支援鍵盤數字鍵 1–5。',
    prevBtn: '上一題',
    backHomeBtn: '回首頁',
    scaleLabels: [
      { value: 1, label: '幾乎沒有', note: '這兩週很少出現' },
      { value: 2, label: '偶爾如此', note: '一週大概 1 次' },
      { value: 3, label: '時常發生', note: '一週出現 2–3 次' },
      { value: 4, label: '經常如此', note: '幾乎隔天就會遇到' },
      { value: 5, label: '非常頻繁', note: '幾乎每天都在消耗' }
    ],
    resultEyebrow: 'REST PRESCRIPTION',
    overallLabel: '綜合缺口指數',
    topTwoTitle: '本週最該先補的 2 種休息',
    balancedTitle: '目前你的七種休息相當平衡',
    balancedLead: '你的各項缺口都處於低檔，代表近期節奏照顧得不錯。以下提供兩件 10 分鐘溫和保養小事，幫你維持這份餘裕。',
    priorityBadge1: '優先處方 01',
    priorityBadge2: '優先處方 02',
    rechargeHeading: '10 分鐘充電小事',
    gaugeTitle: '七格能量缺口刻度',
    gaugeHint: '點擊任一列可切換下方休息百科',
    atlasTitle: '七種休息百科',
    atlasSub: '點擊切換檢視定義、常見訊號與微習慣',
    atlasDefLabel: '什麼是這種休息',
    atlasSignalLabel: '常見缺口訊號',
    atlasMicroLabel: '本週溫和微習慣',
    downloadCardBtn: '下載處方籤圖卡 (PNG)',
    shareResultBtn: '分享處方摘要',
    retakeBtn: '重新檢測',
    demoBanner: '目前顯示的是範例處方，隨時可開始你自己的 14 題檢測。',
    startOwnBtn: '開始我的檢測',
    cardDownloaded: '已下載 1080×1350 處方籤圖卡。',
    cardFailed: '無法生成圖卡，請稍後再試。',
    shareSummaryTemplate: '我的【休息體質處方】綜合缺口 {overall}%：本週最該先補「{t1}（{s1}%）」與「{t2}（{s2}%）」。來測測你缺哪一種休息：',
    shareBalancedTemplate: '我的【休息體質處方】綜合缺口 {overall}%，七種休息目前維持得相當平衡！來測測你的休息體質：',
    verdicts: {
      high: '你的電量不是沒充，而是插錯了插座。先停下硬撐，這週把最缺的兩格補回來。',
      mid: '你有些地方正悄悄透支。不需要請長假，每天挪出 10 分鐘對症充電就能鬆一口氣。',
      low: '你的整體休息節奏相當穩定，只要偶爾幫最高的那一兩格放放氣就很足夠。',
      zero: '難得的輕盈狀態！繼續保持你現在的步調，偶爾留白給自己。'
    },
    cardFooter: '休息體質處方 · by TaiOne',
    cardSubTitle: '本週最該先補的 2 種休息',
    cardDatePrefix: '處方日期',
    questions: [
      '早上醒來時，肩頸、下背或眼神依然感到緊繃沉重，像身體整晚都在值班。',
      '明明躺上床準備睡了，腦袋卻還在排演明天的待辦、對話或沒做完的小事。',
      '一天結束後，對手機通知音、室內白光或旁人說話聲特別容易感到煩躁刺耳。',
      '需要想點子、寫東西或解決問題時，腦中一片乾涸，覺得自己一直在消耗卻沒有輸入。',
      '在工作或日常相處中，常常必須保持客氣、體貼或微笑，把真實的委屈與疲憊先吞下去。',
      '花了很多時間配合應酬、寒暄或待在需要「表現得體」的關係裡，聚會完反而更累。',
      '每天照表操課把事情做完，心裡卻偶爾浮現「我忙這些到底是為了什麼」的空洞感。',
      '久坐或忙了一天下來，明明沒做劇烈運動，四肢卻像灌了鉛一樣只想癱著。',
      '手邊的事並不複雜，卻常常盯著螢幕發呆、難以專心，連決定晚餐吃什麼都覺得費力。',
      '不知不覺盯著螢幕、滑著資訊好幾個小時，眼睛酸澀卻還是停不下來。',
      '已經好一陣子沒有單純停下來看看天空、植物、藝術或任何「沒有目的」的美好事物。',
      '總習慣先照顧別人的感受、很難乾脆說「不」，獨處時才發現心裡其實很透支。',
      '很久沒有和「不用刻意找話題、安靜待在一起也自在」的人好好相處，或徹底享受一段不被打擾的獨處。',
      '覺得自己和周遭世界有點脫節，缺少能讓內心感到踏實、被接住或有歸屬感的時刻。'
    ],
    types: {
      physical: {
        name: '生理休息',
        en: 'Physical',
        short: '身體需要真正鬆開緊繃',
        insight: '不是只靠多睡一小時，而是讓緊繃的肌筋膜、眼睛與循環從「持續待機」切換到溫和修復。',
        actions: [
          '離開座位做 10 分鐘慢速伸展，特別放鬆肩頸、手腕與小腿，配合緩慢吐氣。',
          '用溫熱毛巾敷眼與後頸 10 分鐘，或泡一杯溫開水，讓身體徹底卸下防備。'
        ],
        definition: '分為「被動生理休息」（睡眠、小睡）與「主動生理休息」（柔和伸展、散步、熱敷、深呼吸），讓身體恢復彈性。',
        signals: '睡醒仍覺得全身僵硬、久坐肩頸緊繃、下班後只想攤平卻越躺越累。',
        microHabit: '每工作 60 分鐘起身倒水並轉動肩膀 30 秒，睡前 15 分鐘做 3 組腹式深呼吸。'
      },
      mental: {
        name: '心理休息',
        en: 'Mental',
        short: '大腦需要暫停背景運轉',
        insight: '你的大腦同時開了太多分頁，即使身體靜止，思緒仍在背景高速空轉、消耗決策電量。',
        actions: [
          '拿一張空白紙做「10 分鐘腦內傾倒」，把盤旋在心頭的待辦與雜念全部寫下來，寫完就闔上。',
          '把手機放遠，閉眼聽一段單純的白噪音或雨聲 10 分鐘，刻意不做任何規劃與判斷。'
        ],
        definition: '讓負責專注、記憶與做決定的認知系統暫時下線，把腦中未完成的迴圈清空。',
        signals: '睡前腦袋停不下來、看字看兩行就分神、連選晚餐吃什麼都覺得心累。',
        microHabit: '床頭放一本小紙本，睡前把明天最重要的 3 件事寫出來，告訴大腦「已經記好了」。'
      },
      sensory: {
        name: '感官休息',
        en: 'Sensory',
        short: '神經需要遠離聲光轟炸',
        insight: '螢幕藍光、紅點通知、背景噪音與資訊流，正讓你的感官長期處於超載警戒狀態。',
        actions: [
          '開啟手機飛航或勿擾模式 10 分鐘，調暗室內燈光、閉上眼睛，讓耳朵與視覺一起進入靜音。',
          '走到窗邊或陽台遠望 20 公尺外的景物，不帶手機，單純感受自然光線與空氣流動。'
        ],
        definition: '刻意減少視覺、聽覺與數位刺激，讓過載的神經系統回到安靜基準線。',
        signals: '對通知聲與白光特別煩躁、眼睛乾澀卻停不下滑手機、傍晚容易頭脹。',
        microHabit: '吃飯時把手機蓋面朝下，睡前 30 分鐘改開暖黃小燈、關閉非必要推播。'
      },
      creative: {
        name: '創意休息',
        en: 'Creative',
        short: '靈感需要無目的的美感滋養',
        insight: '當你長期只做「解決問題」的輸出，內在美感水庫會見底，看什麼都只剩任務與效率。',
        actions: [
          '出門散步 10 分鐘，不聽 Podcast、不回訊息，只觀察路邊光影、葉子紋理或建築細節。',
          '翻幾頁攝影集、畫冊、詩集或聽一首純音樂，單純欣賞而不強迫自己產生任何產出。'
        ],
        definition: '透過大自然、藝術、音樂與「沒有 KPI 的欣賞」，重新喚醒內在的好奇心與驚奇感。',
        signals: '想點子時腦袋乾涸、對原本喜歡的事提不起勁、生活只剩重複的待辦清單。',
        microHabit: '在桌面放一盆小植物或一張喜歡的明信片，每週留一次「沒有目的的散步」。'
      },
      emotional: {
        name: '情緒休息',
        en: 'Emotional',
        short: '心裡需要不用演戲的空間',
        insight: '長時間扮演體貼、可靠、情緒穩定的角色，會讓真實感受沒有出口而悄悄耗竭。',
        actions: [
          '花 10 分鐘寫一段只給自己看的誠實筆記，把今天「其實有點委屈或不想配合」的話原封不動寫出來。',
          '找一個讓你完全安心的人，或對著自己溫柔承認「今天我真的累了，不需要表現完美」。'
        ],
        definition: '卸下討好與情緒勞動的面具，允許自己誠實感受、不急著當個「好說話的大人」。',
        signals: '很難拒絕別人、習慣先顧全大局、獨處時突然覺得很委屈或莫名想躲起來。',
        microHabit: '遇到超出負荷的請求時，練習先說「我需要確認一下時間，晚點回覆你」。'
      },
      social: {
        name: '社交休息',
        en: 'Social',
        short: '關係需要從消耗轉回滋養',
        insight: '消耗你的不一定是人群本身，而是必須「維持人設、不停接話」的耗能互動。',
        actions: [
          '給自己 10 分鐘「完全不用回覆任何人」的合法獨處，泡杯茶或咖啡，享受不被打擾的片刻。',
          '傳一則輕鬆短訊給那位「不用客套也自在」的老友，或婉拒一場其實不想去的寒暄。'
        ],
        definition: '分辨「消耗型社交」與「滋養型連結」，在真誠無壓力的陪伴與高品質獨處之間找回平衡。',
        signals: '聚會完比上班還累、看到未讀訊息就想逃避、很久沒和能安靜並肩的人相處。',
        microHabit: '每週為自己預留一段行事曆上的「空白獨處時段」，像重要會議一樣保護它。'
      },
      spiritual: {
        name: '心靈休息',
        en: 'Spiritual',
        short: '內在需要踏實的歸屬與意義',
        insight: '當日子只剩下趕進度與交代任務，內心容易失去錨點，渴望被接住與感到自己正在往在意的地方走。',
        actions: [
          '靜坐 10 分鐘，寫下今天 3 件微小卻讓你覺得「真好」的片刻，重新連回生活的溫度。',
          '做一件微小但不求回報的善意行動（例如真誠感謝某個人、整理一個角落），感受與世界的連結。'
        ],
        definition: '超越日常瑣事，透過靜心、感恩、價值感或社群歸屬，讓內心感到安穩、有意義與被接住。',
        signals: '按表操課卻覺得空洞、常懷疑忙碌的意義、覺得自己像旁觀者一樣與生活脫節。',
        microHabit: '睡前花 1 分鐘回想今天一件值得感謝的小事，每週做一件與自身價值相符的小行動。'
      }
    }
  },
  'zh-CN': {
    appTitle: '休息体质处方',
    appSubtitle: '七大休息模型 · 14 题 · 约 2 分钟',
    homeHeadline: '明明睡满 8 小时，为什么还是觉得累？',
    homeLead: '睡眠只能补足「生理休息」的一部分。花 2 分钟盘点七种日常能量缺口，领取一份专属本周的「休息体质处方签」。',
    startBtn: '开始检测休息体质',
    resumeBtn: '继续上次检测（第 {n}/14 题）',
    viewLastBtn: '查看上次处方签',
    previewEyebrow: '处方签预览 · 真实范例',
    previewTitle: '本周优先补充：感官休息 · 心理休息',
    previewHint: '完成 14 题后，可查看完整七格缺口刻度、10 分钟充电小事，并下载 1080×1350 暖纸处方签图卡。',
    previewDemoBtn: '先看范例处方',
    disclaimer: '仅供自我探索与娱乐参考，非专业医疗或心理诊断。',
    quizEyebrow: '直觉作答 · 依最近两周的真实感受',
    quizProgressLabel: '第 {n} / 14 题',
    quizSideTitle: '不用想太久，选最贴近这两周的频率',
    quizSideHint: '单击选项会自动前往下一题；随时可按「上一题」修改，支持键盘数字键 1–5。',
    prevBtn: '上一题',
    backHomeBtn: '回首页',
    scaleLabels: [
      { value: 1, label: '几乎没有', note: '这两周很少出现' },
      { value: 2, label: '偶尔如此', note: '一周大概 1 次' },
      { value: 3, label: '时常发生', note: '一周出现 2–3 次' },
      { value: 4, label: '经常如此', note: '几乎隔天就会遇到' },
      { value: 5, label: '非常频繁', note: '几乎每天都在消耗' }
    ],
    resultEyebrow: 'REST PRESCRIPTION',
    overallLabel: '综合缺口指数',
    topTwoTitle: '本周最该先补的 2 种休息',
    balancedTitle: '目前你的七种休息相当平衡',
    balancedLead: '你的各项缺口都处于低位，说明近期节奏照顾得不错。以下提供两件 10 分钟温和保养小事，帮你维持这份余裕。',
    priorityBadge1: '优先处方 01',
    priorityBadge2: '优先处方 02',
    rechargeHeading: '10 分钟充电小事',
    gaugeTitle: '七格能量缺口刻度',
    gaugeHint: '点击任一列可切换下方休息百科',
    atlasTitle: '七种休息百科',
    atlasSub: '点击切换查看定义、常见信号与微习惯',
    atlasDefLabel: '什么是这种休息',
    atlasSignalLabel: '常见缺口信号',
    atlasMicroLabel: '本周温和微习惯',
    downloadCardBtn: '下载处方签图卡 (PNG)',
    shareResultBtn: '分享处方摘要',
    retakeBtn: '重新检测',
    demoBanner: '当前显示的是范例处方，随时可开始你自己的 14 题检测。',
    startOwnBtn: '开始我的检测',
    cardDownloaded: '已下载 1080×1350 处方签图卡。',
    cardFailed: '无法生成图卡，请稍后再试。',
    shareSummaryTemplate: '我的【休息体质处方】综合缺口 {overall}%：本周最该先补「{t1}（{s1}%）」与「{t2}（{s2}%）」。来测测你缺哪一种休息：',
    shareBalancedTemplate: '我的【休息体质处方】综合缺口 {overall}%，七种休息目前维持得相当平衡！来测测你的休息体质：',
    verdicts: {
      high: '你的电量不是没充，而是插错了插座。先停下硬撑，这周把最缺的两格补回来。',
      mid: '你有些地方正悄悄透支。不需要请长假，每天挪出 10 分钟对症充电就能松一口气。',
      low: '你的整体休息节奏相当稳定，只要偶尔帮最高的那一两格放放气就很足够。',
      zero: '难得的轻盈状态！继续保持你现在的步调，偶尔留白给自己。'
    },
    cardFooter: '休息体质处方 · by TaiOne',
    cardSubTitle: '本周最该先补的 2 种休息',
    cardDatePrefix: '处方日期',
    questions: [
      '早上醒来时，肩颈、下背或眼神依然感到紧绷沉重，像身体整晚都在值班。',
      '明明躺上床准备睡了，脑袋却还在排演明天的待办、对话或没做完的小事。',
      '一天结束后，对手机通知音、室内白光或旁人说话声特别容易感到烦躁刺耳。',
      '需要想点子、写东西或解决问题时，脑中一片干涸，觉得自己一直在消耗却没有输入。',
      '在工作或日常相处中，常常必须保持客气、体贴或微笑，把真实的委屈与疲惫先吞下去。',
      '花了很多时间配合应酬、寒暄或待在需要「表现得体」的关系里，聚会完反而更累。',
      '每天照表操课把事情做完，心里却偶尔浮现「我忙这些到底是为了什么」的空洞感。',
      '久坐或忙了一天下来，明明没做剧烈运动，四肢却像灌了铅一样只想瘫着。',
      '手边的事并不复杂，却常常盯着屏幕发呆、难以专心，连决定晚餐吃什么都觉得费力。',
      '不知不觉盯着屏幕、刷着信息好几个小时，眼睛酸涩却还是停不下来。',
      '已经好一阵子没有单纯停下来看看天空、植物、艺术或任何「没有目的」的美好事物。',
      '总习惯先照顾别人的感受、很难干脆说「不」，独处时才发现心里其实很透支。',
      '很久没有和「不用刻意找话题、安静待在一起也自在」的人好好相处，或彻底享受一段不被打扰的独处。',
      '觉得自己和周遭世界有点脱节，缺少能让内心感到踏实、被接住或有归属感的时刻。'
    ],
    types: {
      physical: {
        name: '生理休息',
        en: 'Physical',
        short: '身体需要真正松开紧绷',
        insight: '不是只靠多睡一小时，而是让紧绷的肌筋膜、眼睛与循环从「持续待机」切换到温和修复。',
        actions: [
          '离开座位做 10 分钟慢速伸展，特别放松肩颈、手腕与小腿，配合缓慢吐气。',
          '用温热毛巾敷眼与后颈 10 分钟，或泡一杯温开水，让身体彻底卸下防备。'
        ],
        definition: '分为「被动生理休息」（睡眠、小睡）与「主动生理休息」（柔和伸展、散步、热敷、深呼吸），让身体恢复弹性。',
        signals: '睡醒仍觉得全身僵硬、久坐肩颈紧绷、下班后只想摊平却越躺越累。',
        microHabit: '每工作 60 分钟起身倒水并转动肩膀 30 秒，睡前 15 分钟做 3 组腹式深呼吸。'
      },
      mental: {
        name: '心理休息',
        en: 'Mental',
        short: '大脑需要暂停后台运转',
        insight: '你的大脑同时开了太多标签页，即使身体静止，思绪仍在后台高速空转、消耗决策电量。',
        actions: [
          '拿一张空白纸做「10 分钟脑内倾倒」，把盘旋在心头的待办与杂念全部写下来，写完就合上。',
          '把手机放远，闭眼听一段单纯的白噪音或雨声 10 分钟，刻意不做任何规划与判断。'
        ],
        definition: '让负责专注、记忆与做决定的认知系统暂时下线，把脑中未完成的循环清空。',
        signals: '睡前脑袋停不下来、看字看两行就分神、连选晚餐吃什么都觉得心累。',
        microHabit: '床头放一本小纸本，睡前把明天最重要的 3 件事写出来，告诉大脑「已经记好了」。'
      },
      sensory: {
        name: '感官休息',
        en: 'Sensory',
        short: '神经需要远离声光轰炸',
        insight: '屏幕蓝光、红点通知、背景噪音与信息流，正让你的感官长期处于超载警戒状态。',
        actions: [
          '开启手机飞行或勿扰模式 10 分钟，调暗室内灯光、闭上眼睛，让耳朵与视觉一起进入静音。',
          '走到窗边或阳台远望 20 米外的景物，不带手机，单纯感受自然光线与空气流动。'
        ],
        definition: '刻意减少视觉、听觉与数字刺激，让过载的神经系统回到安静基准线。',
        signals: '对通知声与白光特别烦躁、眼睛干涩却停不下刷手机、傍晚容易头胀。',
        microHabit: '吃饭时把手机盖面朝下，睡前 30 分钟改开暖黄小灯、关闭非必要推送。'
      },
      creative: {
        name: '创意休息',
        en: 'Creative',
        short: '灵感需要无目的的美感滋养',
        insight: '当你长期只做「解决问题」的输出，内在美感水库会见底，看什么都只剩任务与效率。',
        actions: [
          '出门散步 10 分钟，不听播客、不回消息，只观察路边光影、叶子纹理或建筑细节。',
          '翻几页摄影集、画册、诗集或听一首纯音乐，单纯欣赏而不强迫自己产生任何产出。'
        ],
        definition: '透过大自然、艺术、音乐与「没有 KPI 的欣赏」，重新唤醒内在的好奇心与惊奇感。',
        signals: '想点子时脑袋干涸、对原本喜欢的事提不起劲、生活只剩重复的待办清单。',
        microHabit: '在桌面放一盆小植物或一张喜欢的明信片，每周留一次「没有目的的散步」。'
      },
      emotional: {
        name: '情绪休息',
        en: 'Emotional',
        short: '心里需要不用演戏的空间',
        insight: '长时间扮演体贴、可靠、情绪稳定的角色，会让真实感受没有出口而悄悄耗竭。',
        actions: [
          '花 10 分钟写一段只给自己看的诚实笔记，把今天「其实有点委屈或不想配合」的话原封不动写出来。',
          '找一个让你完全安心的人，或对着自己温柔承认「今天我真的累了，不需要表现完美」。'
        ],
        definition: '卸下讨好与情绪劳动的面具，允许自己诚实感受、不急着当个「好说话的大人」。',
        signals: '很难拒绝别人、习惯先顾全大局、独处时突然觉得很委屈或莫名想躲起来。',
        microHabit: '遇到超出负荷的请求时，练习先说「我需要确认一下时间，晚点回复你」。'
      },
      social: {
        name: '社交休息',
        en: 'Social',
        short: '关系需要从消耗转回滋养',
        insight: '消耗你的不一定是人群本身，而是必须「维持人设、不停接话」的耗能互动。',
        actions: [
          '给自己 10 分钟「完全不用回复任何人」的合法独处，泡杯茶或咖啡，享受不被打扰的片刻。',
          '发一条轻松短讯给那位「不用客套也自在」的老友，或婉拒一场其实不想去的寒暄。'
        ],
        definition: '分辨「消耗型社交」与「滋养型连结」，在真诚无压力的陪伴与高质量独处之间找回平衡。',
        signals: '聚会完比上班还累、看到未读消息就想逃避、很久没和能安静并肩的人相处。',
        microHabit: '每周为自己预留一段日历上的「空白独处时段」，像重要会议一样保护它。'
      },
      spiritual: {
        name: '心灵休息',
        en: 'Spiritual',
        short: '内在需要踏实的归属与意义',
        insight: '当日子只剩下赶进度与交代任务，内心容易失去锚点，渴望被接住与感到自己正在往在意的地方走。',
        actions: [
          '静坐 10 分钟，写下今天 3 件微小却让你觉得「真好」的片刻，重新连回生活的温度。',
          '做一件微小但不求回报的善意行动（例如真诚感谢某个人、整理一个角落），感受与世界的连结。'
        ],
        definition: '超越日常琐事，透过静心、感恩、价值感或社群归属，让内心感到安稳、有意义与被接住。',
        signals: '按表操课却觉得空洞、常怀疑忙碌的意义、觉得自己像旁观者一样与生活脱节。',
        microHabit: '睡前花 1 分钟回想今天一件值得感谢的小事，每周做一件与自身价值相符的小行动。'
      }
    }
  },
  'en': {
    appTitle: 'Rest Prescription',
    appSubtitle: '7 Types of Rest · 14 items · ~2 min',
    homeHeadline: 'Slept 8 hours, yet still waking up tired?',
    homeLead: 'Sleep only refills part of your physical tank. Take 2 minutes to map your seven rest deficits and receive a calm, actionable weekly rest prescription.',
    startBtn: 'Start Rest Check',
    resumeBtn: 'Continue check (Q{n}/14)',
    viewLastBtn: 'View last prescription',
    previewEyebrow: 'Prescription Preview · Sample',
    previewTitle: 'Priority this week: Sensory · Mental Rest',
    previewHint: 'Finish 14 quick items to see your 7-bar deficit gauge, gentle 10-minute reset ideas, and a downloadable 1080×1350 prescription card.',
    previewDemoBtn: 'View sample card',
    disclaimer: 'For self-exploration and entertainment only; not medical or psychological advice.',
    quizEyebrow: 'Go with your gut · Past 2 weeks',
    quizProgressLabel: 'Question {n} / 14',
    quizSideTitle: 'Pick the frequency that best matches your last two weeks',
    quizSideHint: 'Tap an option to advance automatically. You can step back anytime or use keys 1–5.',
    prevBtn: 'Previous',
    backHomeBtn: 'Home',
    scaleLabels: [
      { value: 1, label: 'Rarely', note: 'Almost never lately' },
      { value: 2, label: 'Occasionally', note: 'Around once a week' },
      { value: 3, label: 'Sometimes', note: '2–3 times a week' },
      { value: 4, label: 'Often', note: 'Almost every other day' },
      { value: 5, label: 'Very often', note: 'Nearly every day' }
    ],
    resultEyebrow: 'REST PRESCRIPTION',
    overallLabel: 'Overall Deficit',
    topTwoTitle: 'Top 2 Rests to Refill This Week',
    balancedTitle: 'Your seven rest types look well balanced',
    balancedLead: 'Your deficit scores are low across the board. Here are two gentle 10-minute maintenance habits to protect your calm rhythm.',
    priorityBadge1: 'Priority 01',
    priorityBadge2: 'Priority 02',
    rechargeHeading: '10-Minute Recharge',
    gaugeTitle: '7-Type Rest Deficit Gauge',
    gaugeHint: 'Tap any bar to inspect its guide below',
    atlasTitle: '7 Types of Rest Guide',
    atlasSub: 'Tap a rest type to view signals and micro-habits',
    atlasDefLabel: 'What it means',
    atlasSignalLabel: 'Common signs',
    atlasMicroLabel: 'Gentle weekly habit',
    downloadCardBtn: 'Download Card (PNG)',
    shareResultBtn: 'Share Summary',
    retakeBtn: 'Retake',
    demoBanner: 'You are viewing a sample prescription. Start your own 14-item check anytime.',
    startOwnBtn: 'Start My Check',
    cardDownloaded: 'Downloaded 1080×1350 prescription card.',
    cardFailed: 'Could not render the card image.',
    shareSummaryTemplate: 'My Rest Prescription (Overall deficit {overall}%): Top 2 to refill this week are {t1} ({s1}%) and {t2} ({s2}%). Check yours:',
    shareBalancedTemplate: 'My Rest Prescription (Overall deficit {overall}%): All 7 rest types look well balanced right now! Check yours:',
    verdicts: {
      high: 'You are not failing to recharge—you may just be plugged into the wrong outlet. Start gently with your top two.',
      mid: 'A couple of quiet tanks are running low. No long vacation needed—ten focused minutes a day can soften the load.',
      low: 'Your overall rhythm is steady. A tiny release valve on your highest one or two bars is plenty.',
      zero: 'A rare, light-footed balance. Keep honoring the pace that is working for you.'
    },
    cardFooter: 'Rest Prescription · by TaiOne',
    cardSubTitle: 'Top 2 Rests to Refill This Week',
    cardDatePrefix: 'Date',
    questions: [
      'When you wake up, your neck, shoulders, lower back, or eyes still feel tight and heavy, as if your body stayed on duty overnight.',
      'Even after getting into bed, your mind keeps rehearsing tomorrow’s tasks, conversations, or unfinished loose ends.',
      'By the end of the day, phone alerts, bright overhead lights, or background chatter feel unusually grating.',
      'When you need fresh ideas or solutions, your mind feels dry—constantly outputting without enough quiet input.',
      'At work or in daily life, you feel pressed to stay polite, composed, or cheerful while swallowing how tired you really feel.',
      'You spend a lot of energy in polite small talk or social settings where you feel you have to perform, leaving more drained than before.',
      'You check off every item on your daily schedule, yet occasionally feel a quiet hollowness asking what all the rush is for.',
      'After a long day of sitting or rushing around, your limbs feel heavy even without strenuous exercise.',
      'Simple tasks leave you staring blankly at the screen, and even choosing what to eat for dinner feels strangely exhausting.',
      'Hours slip away scrolling or staring at screens; your eyes ache, yet it feels hard to put the device down.',
      'It has been a while since you paused simply to look at the sky, plants, art, or something lovely with no agenda.',
      'You tend to put others’ feelings first and struggle to say a clean “no,” only realizing how drained you are once alone.',
      'It has been a while since you spent easy, unforced time with someone you trust—or enjoyed truly uninterrupted solitude.',
      'You feel slightly disconnected from the world around you, missing moments that feel grounded, purposeful, or genuinely belonging.'
    ],
    types: {
      physical: {
        name: 'Physical Rest',
        en: 'Physical',
        short: 'Release hidden muscular tension',
        insight: 'Restoring the body goes beyond extra sleep—it means helping tight muscles, eyes, and circulation step out of standby mode.',
        actions: [
          'Step away for 10 minutes of slow stretching for your neck, wrists, and calves with long, unhurried exhales.',
          'Place a warm towel over your eyes or the back of your neck for 10 minutes, or sip warm water slowly.'
        ],
        definition: 'Includes both passive rest (sleep, naps) and active physical rest (gentle stretching, slow walks, warmth, deep breathing).',
        signals: 'Waking up stiff, tight shoulders from desk hours, feeling heavy even after lying on the couch.',
        microHabit: 'Stand up once an hour to roll your shoulders for 30 seconds, and take 3 slow belly breaths before bed.'
      },
      mental: {
        name: 'Mental Rest',
        en: 'Mental',
        short: 'Pause background cognitive loops',
        insight: 'Too many open tabs are running in your head—even when your body sits still, your mind keeps spending decision energy.',
        actions: [
          'Do a 10-minute brain dump on blank paper: write every lingering to-do and worry, then close the notebook.',
          'Put your phone in another room and listen to soft rain or white noise for 10 minutes with zero planning.'
        ],
        definition: 'Giving the cognitive system responsible for focus, memory, and decisions a clean break from open loops.',
        signals: 'Racing thoughts at bedtime, rereading the same line, feeling wiped out by tiny everyday choices.',
        microHabit: 'Keep a notepad by your bed to park tomorrow’s top 3 items so your mind knows they are safely held.'
      },
      sensory: {
        name: 'Sensory Rest',
        en: 'Sensory',
        short: 'Step out of screen and noise glare',
        insight: 'Blue light, notification pings, harsh lighting, and constant feeds keep your nervous system on quiet high alert.',
        actions: [
          'Switch your phone to Do Not Disturb for 10 minutes, dim the lights, and close your eyes in total silence.',
          'Look out a window at something far away for 10 minutes without your phone, letting your eyes soften.'
        ],
        definition: 'Intentionally lowering visual, auditory, and digital input so your nervous system can return to a calm baseline.',
        signals: 'Irritability at pings or bright lights, dry eyes that keep scrolling anyway, evening head heaviness.',
        microHabit: 'Place your phone face-down during meals and switch to warm lamp light 30 minutes before sleep.'
      },
      creative: {
        name: 'Creative Rest',
        en: 'Creative',
        short: 'Refill wonder without an agenda',
        insight: 'Pure problem-solving output drains your inner reservoir until everything starts looking like a checklist.',
        actions: [
          'Take a 10-minute walk with no podcast or messages—just notice light, leaves, textures, or quiet street corners.',
          'Flip through a photo book, art print, poem, or instrumental track purely to enjoy it, with zero goal to produce.'
        ],
        definition: 'Reawakening curiosity and awe through nature, art, music, and unhurried appreciation with no KPI attached.',
        signals: 'Feeling blank when brainstorming, losing spark for favorite hobbies, days feeling purely transactional.',
        microHabit: 'Keep one small plant or favorite postcard at your desk and take one aimless walk each week.'
      },
      emotional: {
        name: 'Emotional Rest',
        en: 'Emotional',
        short: 'Space to drop the polite mask',
        insight: 'Constantly being the steady, agreeable, reliable one leaves your honest feelings nowhere to exhale.',
        actions: [
          'Spend 10 minutes writing an unfiltered note for your eyes only about what felt heavy or unfair today.',
          'Tell a safe friend—or gently admit to yourself—that you are tired today and do not have to be effortless.'
        ],
        definition: 'Having room to be honest about how you feel instead of performing cheerfulness or managing everyone else’s comfort.',
        signals: 'Trouble saying no, reflexively smoothing things over, sudden waves of quiet exhaustion when alone.',
        microHabit: 'When asked for a favor beyond your capacity, try: “Let me check my bandwidth and get back to you.”'
      },
      social: {
        name: 'Social Rest',
        en: 'Social',
        short: 'Shift from draining to nourishing ties',
        insight: 'What drains you is rarely people alone—it is interactions where you must perform, entertain, or stay guarded.',
        actions: [
          'Claim 10 minutes of guilt-free solitude with a cup of tea where no one expects a reply from you.',
          'Send a low-pressure note to a friend you can sit silently with, or gently pass on one obligatory hangout.'
        ],
        definition: 'Discerning between draining social obligations and restorative connection—plus protecting genuine solitude.',
        signals: 'Leaving gatherings more tired than work, dreading unread chats, missing easy silence with trusted people.',
        microHabit: 'Block one protected “no-plans” window on your calendar each week and treat it like a real appointment.'
      },
      spiritual: {
        name: 'Spiritual Rest',
        en: 'Spiritual',
        short: 'Reconnect with meaning and grounding',
        insight: 'When life turns into pure task completion, your inner compass craves warmth, belonging, and a sense of why.',
        actions: [
          'Sit quietly for 10 minutes and jot down 3 small moments today that felt genuinely warm or grounding.',
          'Offer one quiet, unannounced kindness—a sincere thank-you or tidying a shared space—to feel connected again.'
        ],
        definition: 'Feeling grounded, purposeful, and part of something larger through stillness, gratitude, values, or community.',
        signals: 'Going through the motions with a hollow feeling, wondering what the rush is for, feeling slightly detached.',
        microHabit: 'Spend one quiet minute before sleep naming one small thing you are grateful for today.'
      }
    }
  },
  'ja': {
    appTitle: '休息タイプ処方箋',
    appSubtitle: '7つの休息モデル · 全14問 · 約2分',
    homeHeadline: '8時間寝たのに、なぜまだ疲れているの？',
    homeLead: '睡眠で補えるのは「身体の休息」の一部だけ。2分で7つの休息不足を見える化し、今週のやさしい「休息処方箋」を受け取りましょう。',
    startBtn: '休息タイプを診断する',
    resumeBtn: '前回の続きから（{n}/14問）',
    viewLastBtn: '前回の処方箋を見る',
    previewEyebrow: '処方箋プレビュー · サンプル',
    previewTitle: '今週の優先チャージ：感覚の休息 · 思考の休息',
    previewHint: '14問に答えると、7段階ゲージ・10分チャージ習慣・1080×1350の処方箋カード画像が生成されます。',
    previewDemoBtn: 'サンプルを見る',
    disclaimer: '自己理解とリフレッシュの参考用であり、医療・心理診断ではありません。',
    quizEyebrow: '直感で回答 · ここ2週間の感覚',
    quizProgressLabel: '第 {n} / 14 問',
    quizSideTitle: '考えすぎず、ここ2週間に最も近い頻度を選んでください',
    quizSideHint: '選ぶと自動で次へ進みます。「前へ」で修正でき、キーボードの 1〜5 でも操作できます。',
    prevBtn: '前へ',
    backHomeBtn: 'ホーム',
    scaleLabels: [
      { value: 1, label: 'ほとんどない', note: 'ここ2週間は稀' },
      { value: 2, label: 'たまにある', note: '週に1回ほど' },
      { value: 3, label: 'ときどきある', note: '週に2〜3回' },
      { value: 4, label: 'よくある', note: 'ほぼ隔日' },
      { value: 5, label: 'とても頻繁', note: 'ほぼ毎日' }
    ],
    resultEyebrow: 'REST PRESCRIPTION',
    overallLabel: '総合不足スコア',
    topTwoTitle: '今週まず補いたい 2つの休息',
    balancedTitle: '7つの休息はとてもバランスが取れています',
    balancedLead: 'どの項目も不足度が低く、今のペースを上手に保てています。心地よい余白を守るための10分メンテナンスをご提案します。',
    priorityBadge1: '優先処方 01',
    priorityBadge2: '優先処方 02',
    rechargeHeading: '10分チャージの小さな行動',
    gaugeTitle: '7つの休息不足ゲージ',
    gaugeHint: '行をタップすると下の休息ガイドが切り替わります',
    atlasTitle: '7つの休息ガイド',
    atlasSub: 'タップして意味・サイン・小さな習慣を確認',
    atlasDefLabel: 'この休息について',
    atlasSignalLabel: 'よくある不足サイン',
    atlasMicroLabel: '今週の小さな習慣',
    downloadCardBtn: '処方箋カードを保存 (PNG)',
    shareResultBtn: '結果をシェア',
    retakeBtn: 'もう一度診断',
    demoBanner: 'サンプルの処方箋を表示中です。いつでも自分の14問診断を始められます。',
    startOwnBtn: '自分の診断を始める',
    cardDownloaded: '1080×1350の処方箋カードを保存しました。',
    cardFailed: 'カードの生成に失敗しました。',
    shareSummaryTemplate: '私の【休息タイプ処方箋】総合不足 {overall}%：今週まず補いたいのは「{t1}（{s1}%）」と「{t2}（{s2}%）」。あなたの休息タイプも診断：',
    shareBalancedTemplate: '私の【休息タイプ処方箋】総合不足 {overall}%。7つの休息がとてもバランス良く保てています！診断はこちら：',
    verdicts: {
      high: '充電不足ではなく、コンセントの種類が少し違っていただけかも。今週は上位2つからやさしく補いましょう。',
      mid: '気づかないうちに少し消耗している領域があります。長期休暇は不要、毎日10分のピンポイント休息で軽くなります。',
      low: '全体の休息リズムは安定しています。少し高めの1〜2項目をたまに緩めるだけで十分です。',
      zero: 'とても軽やかなバランスです。今の心地よいペースを大切に続けてください。'
    },
    cardFooter: '休息タイプ処方箋 · by TaiOne',
    cardSubTitle: '今週まず補いたい 2つの休息',
    cardDatePrefix: '日付',
    questions: [
      '朝起きたとき、首や肩、腰や目の奥にこわばりや重だるさが残っている。',
      '布団に入っても、明日の予定ややり残したこと、会話の振り返りが頭から離れない。',
      '一日の終わりに、通知音や白い照明、周囲の話し声がいつもより刺激的に感じる。',
      'アイデアを出したり文章を書くとき、頭が乾いたように感じ、出力ばかり続いている気がする。',
      '仕事や日常で丁寧さや笑顔を保とうとして、本当の本音やしんどさを飲み込みがちだ。',
      '気を使う会話や場に時間を使い、集まりのあとにどっと疲れを感じることがある。',
      '日々のタスクはこなしているのに、「何のために急いでいるんだろう」とふと空虚に感じる。',
      '激しい運動はしていないのに、デスクワークや移動のあと手足が鉛のように重い。',
      '簡単な作業でも画面を見つめたまま集中できず、夕食を決めるだけで疲れてしまう。',
      '気づけば何時間も画面を見続け、目が乾いているのにスマホを置きづらい。',
      '空や植物、アートなど「目的のない美しいもの」をぼんやり眺める時間が最近ない。',
      '相手の気持ちを優先して断れず、一人になってから心の消耗に気づくことが多い。',
      '気負わず静かに過ごせる人との時間、または誰にも邪魔されない一人時間が不足している。',
      '周囲とのつながりが薄く感じられ、心が落ち着く居場所や手応えが足りない気がする。'
    ],
    types: {
      physical: {
        name: '身体の休息',
        en: 'Physical',
        short: 'こわばりをやさしくほどく',
        insight: '睡眠時間だけでなく、緊張した筋肉や目、巡りを「待機モード」から緩める時間が必要です。',
        actions: [
          '席を離れて10分だけ首・肩・手首・ふくらはぎをゆっくり伸ばし、長めに息を吐く。',
          '蒸しタオルで目元と首の後ろを10分温めるか、白湯をゆっくり飲んで体を緩める。'
        ],
        definition: '睡眠や仮眠の「受動的な休息」と、ストレッチ・散歩・深呼吸などの「能動的な身体ケア」の両方を含みます。',
        signals: '寝起きのだるさ、肩や首の張り、横になっても抜けない重さ。',
        microHabit: '1時間に1回立ち上がって肩を30秒回し、寝る前に3回ゆっくり腹式呼吸をする。'
      },
      mental: {
        name: '思考の休息',
        en: 'Mental',
        short: '頭のバックグラウンドを止める',
        insight: '頭の中でタブが開きっぱなしになり、体が止まっていても判断エネルギーを消費し続けています。',
        actions: [
          '白い紙に10分間、気になっている予定や雑念をすべて書き出し、書き終えたら閉じる。',
          'スマホを離し、雨音や環境音を10分だけ目を閉じて聴き、何も計画しない時間を作る。'
        ],
        definition: '集中・記憶・意思決定を担う認知の働きを一時停止させ、頭の中の未完了を空にすること。',
        signals: '寝る前の思考ループ、同じ行を何度も読む、小さな選択が面倒になる。',
        microHabit: '枕元にメモを置き、寝る前に明日の大事な3つを書き出して頭から降ろす。'
      },
      sensory: {
        name: '感覚の休息',
        en: 'Sensory',
        short: '光と音の刺激から離れる',
        insight: '画面の光、通知、生活音や情報流が続き、五感と神経がずっと警戒モードになっています。',
        actions: [
          '10分間だけスマホを通知オフにし、照明を落として目を閉じ、静けさの中で休む。',
          'スマホを持たずに窓辺から遠くの景色を10分眺め、自然光と空気を感じる。'
        ],
        definition: '視覚・聴覚・デジタル刺激を意識的に減らし、過負荷になった神経を静かな基準に戻すこと。',
        signals: '通知音や蛍光灯へのイライラ、目が疲れても画面を見続けてしまう。',
        microHabit: '食事中はスマホを伏せ、就寝30分前から暖色の間接照明に切り替える。'
      },
      creative: {
        name: '創造の休息',
        en: 'Creative',
        short: '目的のない美しさで満たす',
        insight: '課題解決ばかり続けていると感性の泉が乾き、日常がただの作業リストに見えてしまいます。',
        actions: [
          '音声や通知を切って10分散歩し、光の影や葉の形、街の細部だけを眺める。',
          '写真集や画集、詩やインスト音楽を「何かを得るため」ではなく純粋に味わう。'
        ],
        definition: '自然やアート、音楽など「成果を求めない鑑賞」を通じて好奇心とときめきを取り戻すこと。',
        signals: '発想が浮かばない、好きだったことへの興味が薄れる、効率ばかり気になる。',
        microHabit: '机に小さな植物や気に入ったポストカードを置き、週1回目的のない散歩をする。'
      },
      emotional: {
        name: '感情の休息',
        en: 'Emotional',
        short: 'いい人を休める安心な場所',
        insight: '穏やかで頼れる自分でい続けようとするほど、本音の置き場がなくなり静かに疲れていきます。',
        actions: [
          '誰にも見せないメモに10分間、「本当は少ししんどかったこと」をそのまま書き出す。',
          '安心できる相手、あるいは自分自身に「今日は疲れたから完璧じゃなくていい」と認める。'
        ],
        definition: '気配りや感情労働の仮面を外し、ありのままの気持ちを安全に表現できる状態。',
        signals: '頼まれごとを断れない、空気を優先しすぎる、一人になるとどっと虚しくなる。',
        microHabit: '迷う依頼には「予定を確認してから返事します」と一拍置く習慣を作る。'
      },
      social: {
        name: '対人の休息',
        en: 'Social',
        short: '消耗する関係から心地よい余白へ',
        insight: '疲れの原因は人そのものではなく、「うまく振る舞わなければ」と力が入る関係性にあります。',
        actions: [
          '誰にも返信しなくていい10分間を確保し、お茶を淹れて静かな一人時間を味わう。',
          '沈黙も心地よい友人に短い挨拶を送るか、気乗りしない誘いをやさしく見送る。'
        ],
        definition: '消耗する付き合いを減らし、自然体でいられるつながりと質の高い一人時間の調和をとること。',
        signals: '集まりのあとにぐったりする、未読通知を見るのが重い、静かな時間が恋しい。',
        microHabit: '毎週カレンダーに「予定を入れない一人時間」を先にブロックして守る。'
      },
      spiritual: {
        name: '心の休息',
        en: 'Spiritual',
        short: '静かな手応えとつながりを取り戻す',
        insight: '予定をこなすだけの日々が続くと、心の軸が揺らぎ「ここにいていい」という安心感を求めます。',
        actions: [
          '10分静かに座り、今日「ちょっと良かった」と感じた小さな瞬間を3つ書き留める。',
          '見返りを求めない小さな親切（感謝を伝える、空間を整えるなど）を1つ行う。'
        ],
        definition: '静けさや感謝、大切にしたい価値観とのつながりを通じて、安心感と意味を思い出すこと。',
        signals: '淡々とこなしているのに空虚、忙しさの意味を見失う、どこか置いていかれた感覚。',
        microHabit: '寝る前の1分だけ、今日ありがたかった小さな出来事を1つ思い出す。'
      }
    }
  }
};

function getRestContent(langCode) {
  if (REST_CONTENT[langCode]) return REST_CONTENT[langCode];
  if (typeof langCode === 'string' && langCode.startsWith('zh')) {
    return langCode === 'zh-CN' ? REST_CONTENT['zh-CN'] : REST_CONTENT['zh-TW'];
  }
  return REST_CONTENT.en;
}
