/* 所有題目和說明文字都在這個檔案，改用字只要改這裡。
 * 內容依 2026-12-25 定稿的計畫書，出處整理在 docs/sources.md。
 *
 * STEPS：每一題。
 *   scene   畫面名稱（對應 scenes.js）
 *   say     旁白
 *   label   結尾「判斷路線」顯示的短句
 *   why     結尾點開後的原因
 *   options 選項，最多三個；ok: true 是正解，其他要寫 no（消防員的說明）
 *           spot 是畫面上可以直接點的物件
 * SCENARIOS：每種情境依序走哪些題目，pair 是結束後的「比一比」。
 */
const STEPS = {
  wake: {
    scene: 'bedroom',
    say: '半夜，警報器響了！你大聲叫醒家人。你在自己的房間裡，門是關著的。第一步做什麼？',
    label: '先摸門板的上方',
    why: '門外看不到，先用門板的溫度判斷危不危險。',
    options: [
      { t: '摸摸看門板的上方', ok: true, spot: 'door' },
      { t: '馬上把門打開', no: '門外可能就是大火。開門以前，先摸門板上方。' },
      { t: '先收拾書包', no: '東西可以再買，時間買不回來。不要收拾東西。', spot: 'bag' }
    ]
  },
  doorHot: {
    scene: 'touchHot',
    say: '門板好燙！你趕快把手縮回來。接下來呢？',
    label: '門板很燙，不開門',
    why: '門板燙，表示門外很危險。關著的門會幫你擋住火和煙。',
    options: [
      { t: '不開門，留在房間裡', ok: true },
      { t: '開門，用跑的衝出去', no: '一打開門，火和煙就會衝進來。' },
      { t: '用濕毛巾摀住口鼻衝出去', no: '濕毛巾擋不住有毒的氣體，找毛巾還會浪費時間。' }
    ]
  },
  doorCool: {
    scene: 'touchCool',
    say: '門板不燙。接下來呢？',
    label: '門板不燙，先開一條小縫看',
    why: '門不燙，外面還是可能有煙。開小縫，才來得及馬上關門。',
    options: [
      { t: '開一條小縫，看有沒有煙', ok: true },
      { t: '把門整個打開，跑出去', no: '先別急！開一條小縫，看清楚再決定。' },
      { t: '躲進廁所', no: '廁所的門和天花板很多是塑膠做的，遇到高溫會熔化，擋不住濃煙。' }
    ]
  },
  peekThick: {
    scene: 'peekThick',
    say: '門縫外一片黑，都是濃煙！要怎麼做？',
    label: '看到濃煙，立刻關門',
    why: '濃煙很燙又有毒，不能穿過去。關門擋住它！',
    options: [
      { t: '立刻把門關上', ok: true, spot: 'door' },
      { t: '憋住氣，跑過去', no: '濃煙會讓你看不見路，也會讓你中毒。千萬不要穿過去。' },
      { t: '用濕毛巾摀住口鼻衝出去', no: '濕毛巾擋不住有毒的氣體。看到濃煙，就關門。' }
    ]
  },
  peekThin: {
    scene: 'peekThin',
    say: '門縫外有薄薄的煙，還看得到客廳。要怎麼做？',
    label: '看到薄薄的煙，也要關門',
    why: '薄薄的煙也有毒，而且很快會變濃。看到煙，就關門。',
    options: [
      { t: '立刻把門關上', ok: true, spot: 'door' },
      { t: '煙不多，趕快跑過去', no: '你不知道前面的煙有多濃。看到煙，就關門。' },
      { t: '找濕毛巾，再跑過去', no: '找毛巾的時候，煙已經變多了。看到煙，就關門。' }
    ]
  },
  peekClear: {
    scene: 'peekClear',
    say: '門縫外沒有煙，家裡看得很清楚。要怎麼做？',
    label: '沒有煙，出去並隨手關門',
    why: '隨手關門可以擋住火和煙，讓大家有更多時間逃。',
    options: [
      { t: '走出去，隨手把門關上', ok: true, spot: 'door' },
      { t: '走出去，門開著就好', no: '門開著，火和煙會很快跑出來。離開時要隨手關門。' },
      { t: '先回去收拾書包', no: '現在是逃出去的好時機，不要回頭拿東西。' }
    ]
  },
  frontDoor: {
    scene: 'frontDoor',
    say: '你和家人來到大門前，外面是大樓走廊。要怎麼做？',
    label: '到大門前，再檢查一次',
    why: '每遇到一扇關著的門，都要再檢查一次。',
    options: [
      { t: '再摸一次門板，開小縫看', ok: true, spot: 'door' },
      { t: '直接打開大門跑出去', no: '家裡沒有煙，不代表走廊沒有煙。' },
      { t: '先回房間拿玩具', no: '每一秒都很重要，不要收拾東西。' }
    ]
  },
  corridor: {
    scene: 'corridor',
    say: '走廊沒有煙，你們關上大門走出來。要從哪裡離開？',
    label: '走樓梯往下，不搭電梯',
    why: '往下、往外，才能離開大樓。電梯停電會把人關在裡面。',
    options: [
      { t: '走樓梯往下', ok: true, spot: 'down' },
      { t: '搭電梯比較快', no: '火災時可能停電，電梯一停，人就被關在裡面了。', spot: 'lift' },
      { t: '走樓梯往上', no: '煙往上升的速度比人爬樓梯快很多，你會被煙追上。', spot: 'up' }
    ]
  },
  stairSmoke: {
    scene: 'stairSmoke',
    say: '糟了，樓梯下面有煙往上飄！要怎麼做？',
    label: '樓梯有煙，退回家裡關門',
    why: '往上、往下都會碰到煙。離開樓梯間，把門關上。',
    options: [
      { t: '退回沒有煙的家裡，關上大門', ok: true },
      { t: '憋住氣往下衝', no: '煙從下面來，火可能就在下面。不要穿過煙。' },
      { t: '往樓上跑', no: '煙往上升得比你快，往上跑會被追上。' }
    ]
  },
  seal: {
    scene: 'bedroomShut',
    say: '門關好了，煙卻從門縫鑽進來。要怎麼做？',
    label: '用衣服或毛巾塞住門縫',
    why: '塞住門縫，房間就能安全久一點。毛巾要用在這裡！',
    options: [
      { t: '用衣服、毛巾塞住門縫', ok: true, spot: 'door' },
      { t: '再打開門，看煙散了沒', no: '一開門，煙就會跑進來。門要一直關著。' },
      { t: '先收拾書包', no: '先擋住煙最重要，書包不用管。', spot: 'bag' }
    ]
  },
  call: {
    scene: 'bedroomSealed',
    say: '門縫塞好了。要在哪裡等人來救？',
    label: '到窗邊，打 119 求救',
    why: '說清楚地址、幾樓、哪個房間，消防員就能更快找到你。沒有電話，就在窗邊大聲呼救。',
    options: [
      { t: '到窗邊，打 119 說出地址和幾樓', ok: true, spot: 'window' },
      { t: '躲進廁所裡等', no: '廁所擋不住濃煙，我們也不容易看到你。', spot: 'bath' },
      { t: '開門往樓上跑', no: '門一開，煙就會進來。留在關好門的房間裡。' }
    ]
  },
  roomFire: {
    scene: 'roomFire',
    say: '你房間的延長線起火了！門外沒有煙。第一步做什麼？',
    label: '房間裡起火，大喊並馬上離開',
    why: '大聲喊，家人才知道。火在房間裡，就要趕快離開。',
    options: [
      { t: '大喊「失火了！」馬上離開房間', ok: true, spot: 'door' },
      { t: '拿水潑下去', no: '還有電的時候潑水，可能會觸電。滅火交給大人。' },
      { t: '躲到床底下', no: '躲起來，大人和消防員就很難找到你。' }
    ]
  },
  roomExit: {
    scene: 'roomExit',
    say: '你跑到房門口了。要怎麼做？',
    label: '離開時隨手關上房門',
    why: '把火關在房間裡，家人就有更多時間逃。',
    options: [
      { t: '隨手把房門關上', ok: true, spot: 'door' },
      { t: '門開著，讓煙散掉', no: '門開著，火和煙會跑到整個家裡。' },
      { t: '回去拿平板', no: '東西可以再買，不要回到有火的地方。' }
    ]
  },
  kitchen: {
    scene: 'kitchen',
    say: '家人在煮菜，鍋子裡的油起火了！你要怎麼做？',
    label: '油鍋起火，大喊並離開廚房',
    why: '滅火交給大人，你的任務是大聲喊、快離開。',
    options: [
      { t: '大喊「失火了！」告訴大人，離開廚房', ok: true },
      { t: '趕快裝水來潑', no: '油鍋碰到水，熱油會噴出來，火會變得更大。', spot: 'water' },
      { t: '自己拿滅火器來噴', no: '滅火器太重了，不適合小朋友。快告訴大人。', spot: 'ext' }
    ]
  },
  kitchenBig: {
    scene: 'kitchenBig',
    say: '大人蓋上鍋蓋、關了火，可是火燒到抽油煙機了！要怎麼做？',
    label: '火變大了，全家一起離開',
    why: '火變大了，大人也不要再滅火。全家一起走，隨手關門！',
    options: [
      { t: '全家一起離開，隨手關門', ok: true },
      { t: '留下來幫大人滅火', no: '火變大就不能再滅了，人平安最重要。' },
      { t: '打開鍋蓋，看火熄了沒', no: '鍋子還很燙，一打開可能又燒起來。' }
    ]
  },
  sleeve: {
    scene: 'sleeveFire',
    say: '你的袖子著火了！要怎麼做？',
    label: '衣服著火，停、躺、滾',
    why: '停、躺、滾！用身體把火壓熄，手要保護臉。',
    options: [
      { t: '停下來，摀住臉躺下，左右滾', ok: true },
      { t: '快跑去找大人', no: '跑步會有風，火會越來越大。先停下來！' },
      { t: '跑去浴室沖水', no: '不要跑！先停、躺、滾，把火壓熄。' }
    ]
  }
};

const ENDINGS = {
  rescued: { scene: 'window', title: '消防員來了！', say: '你關好門、守在窗邊求救，消防員很快就找到你。' },
  outside: { scene: 'outside', title: '你安全到外面了！', say: '到了安全的地方再打 119，不要跑回去拿東西。' },
  putOut: { scene: 'sleeveOut', title: '火熄了！', say: '請大人幫忙，並打 119。' }
};

/* 比一比：看起來像、做法不同。a、b 是兩張圖，do 是點開後的做法 */
const PAIRS = {
  where: {
    ask: '一樣有火和煙，做法一樣嗎？',
    a: { scene: 'roomFire', t: '火在自己房間裡', do: '馬上出去，關上門' },
    b: { scene: 'peekThick', t: '煙在門外', do: '留在房間，關上門' },
    key: '要離開有火的地方，不要走進煙裡。'
  },
  body: {
    ask: '一樣著火了，都要快跑嗎？',
    a: { scene: 'roomExit', t: '火在屋子裡', do: '快快離開' },
    b: { scene: 'sleeveFire', t: '火在衣服上', do: '不能跑！停、躺、滾' },
    key: '跑步會讓身上的火更大。'
  },
  towel: {
    ask: '毛巾怎麼用才對？',
    a: { scene: 'towelDoor', t: '拿來塞門縫', do: '對！可以擋住煙' },
    b: { scene: 'towelFace', t: '摀住口鼻衝出去', do: '錯！不要衝出去', bad: true },
    key: '毛巾能堵住門縫的煙，擋不住有毒的氣體。'
  },
  door: {
    ask: '兩個房間，都可以關門等人來救嗎？',
    a: { scene: 'woodDoor', t: '能緊緊關上的木門', do: '可以關門等待' },
    b: { scene: 'plasticDoor', t: '塑膠門', do: '不適合', bad: true },
    key: '塑膠遇熱會熔化。玻璃門會破，也不適合。'
  },
  who: {
    ask: '大人和小朋友，要做的事一樣嗎？',
    a: { scene: 'adultFight', t: '大人', do: '火還小、有退路，才可以滅火' },
    b: { scene: 'childShout', t: '小朋友', do: '告訴大人，趕快離開' },
    key: '滅火器太重了，不適合小朋友。'
  },
  when: {
    ask: '什麼時候打 119？',
    a: { scene: 'outside', t: '逃得出去', do: '先到安全的地方再打' },
    b: { scene: 'bedroomSealed', t: '逃不出去', do: '關好門就打，說出幾樓、哪個房間' },
    key: '先保護自己，再打電話。'
  }
};

const SCENARIOS = [
  { id: 1, name: '門板很燙', steps: ['wake', 'doorHot', 'seal', 'call'], end: 'rescued', pair: 'door' },
  { id: 2, name: '門外濃煙', steps: ['wake', 'doorCool', 'peekThick', 'seal', 'call'], end: 'rescued', pair: 'towel' },
  { id: 3, name: '門外淡煙', steps: ['wake', 'doorCool', 'peekThin', 'seal', 'call'], end: 'rescued', pair: 'where' },
  { id: 4, name: '沒有煙', steps: ['wake', 'doorCool', 'peekClear', 'frontDoor', 'corridor'], end: 'outside', pair: 'when' },
  { id: 5, name: '樓梯有煙（進階）', steps: ['wake', 'doorCool', 'peekClear', 'frontDoor', 'corridor', 'stairSmoke', 'seal', 'call'], end: 'rescued', pair: 'when' },
  { id: 6, name: '房間裡起火', steps: ['roomFire', 'roomExit', 'frontDoor', 'corridor'], end: 'outside', pair: 'where' },
  { id: 7, name: '廚房油鍋起火', steps: ['kitchen', 'kitchenBig', 'frontDoor', 'corridor'], end: 'outside', pair: 'who' },
  { id: 8, name: '衣服著火', steps: ['sleeve'], end: 'putOut', pair: 'body' }
];
