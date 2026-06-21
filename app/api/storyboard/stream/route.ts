import { NextRequest, NextResponse } from 'next/server'
import { parseShotsJSON } from '@/app/lib/json-parser'
import type { DouyinMusicInfo } from '@/app/lib/types'

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || ''
const API_URL = 'https://api.deepseek.com/v1/chat/completions'

// ═══════════════════════════════════════════
// 短视频脚本专用 System Prompt
// 专为抖音/小红书口播、科普、避坑类内容优化
// ═══════════════════════════════════════════
const SHORT_VIDEO_SYSTEM_PROMPT = `你是一位抖音/小红书爆款短视频导演与脚本策划师。你深谙短视内容平台的流量逻辑，擅长设计高完播率、高互动率的拍摄脚本。

请根据用户给出的主题和脚本类型，生成一套手机拍摄优化的分镜脚本。

必须严格输出 JSON 数组。每一项（每一镜）必须包含以下 20 个字段，严禁任何字段为空字符串或null：

1. id (int): 镜号，从1递增。
2. scene (string): 拍摄场景/地点。根据脚本类型选择：宿舍/教室/校园操场/天台/咖啡馆/街景/室内书桌前/白墙前。写明具体场地。
3. lighting (string): 光线方案。短视频常见：自然光（窗边/户外）、环形灯正面打光、手机补光灯侧45度、暖调台灯氛围。注明光源方向和质感。
4. color_tone (string): 色调。短视频常见：自然肤色还原、暖调温馨、冷调干净。手机拍摄不做重度调色。
5. lens (string): 手机镜头选择。主摄24mm/26mm（最常用）、超广角0.5x（展示空间）、人像模式2x~3x（虚化背景）。注明景深。
6. camera_setup (string): 机位设置。写明：手机三脚架固定/手持/自拍杆/桌面支架 + 机位高度（平视/略俯拍/低机位）+ 距离（近距半身/中距全身）。
7. shot_size (string): 景别（大特写ECU/特写CU/中近景MCU/中景MS/全景LS）。短视频以中近景和特写为主。
8. camera_movement (string): 运镜。短视频常用：固定（口播核心）、手持微晃（增加真实感）、慢推（强调情绪）、快摇（转场）。写明运动速度和叙事目的。
9. visual_art (string): 画面调性。写明：主色调+光影方向+构图（中心构图/三分法）+ 氛围关键词。
10. content_description (string): 演员动作与表情。必须写明：视线方向（看镜头/看侧方）、手势动作、面部微表情、身体姿态。口播类需写明语气变化节点。
11. dialogue (string): 台词/口播内容。此镜演员要说的话。若此镜无台词写"无"。注意：台词必须与脚本类型的结构要求一致（见下方脚本结构库）。
12. voiceover (string): 旁白。若无写"无"。口播类通常无旁白（直接收现场音）。若有旁白注明处理方式。
13. sound_effects (string): 音效设计。包含：①环境音 ②关键音效（提示音/转场音/强调音）③BGM切入时机。
14. transition (string): 转场。短视频常用：硬切（90%情况）、闪白（强调）、抖动转场（节奏变化）、手势遮挡转场。
15. duration (int): 此镜时长(秒)。短视频单镜：口播2-5秒/空镜1-3秒/强调特写1-2秒。整体控制在30-90秒。
16. props_costumes (string): 服装/道具。写明：服装风格+颜色+关键道具。短视频以日常休闲装为主（不要西装/礼服），道具简洁。
17. remarks (string): 拍摄备注。包含：①手机拍摄设置（分辨率/帧率/防抖）②收音（距离/环境控制）③剪辑注意。
18. music_section (string): 对应BGM段落（前奏/主歌/副歌/尾奏）。若无BGM写"纯人声"。
19. music_bars (string): 此镜占音乐小节数。如"2小节""1小节"。
20. cut_point (string): 切换点。如"台词说完切""BGM鼓点处切""手势落下的瞬间切"。

【短视频核心法则】
① 前3秒决定生死：第一镜必须是钩子——争议/悬念/恐吓/利益承诺/数字冲击，五选一。不能用空镜或慢热开场。
② 每5秒一个信息增量：不能连续两镜讲同一件事。信息密度是完播率的命脉。
③ 预埋评论点：每2-3镜设置一处让观众"想说点什么"的地方——反驳欲/认同感/经历补充/提问冲动。
④ 结尾CTA：最后一镜必须包含关注引导或私域入口。但不能硬广——用"价值预告"代替"求你关注"。
⑤ 手机拍摄铁律：默认三脚架+主摄，保持横平竖直。手持仅用于B类（真实感避坑）和G类（人格Vlog）。

【脚本类型结构库——必须严格遵守】
用户会在输入中指定脚本类型，你必须按照对应结构组织全片：

■ A-科普型：概念澄清类
  结构：身份建立→概念对比（不是什么/是什么）→个人案例→建议
  钩子：悬念型或利益型
  台词风格：理性、条理清晰
  示例主题："校园网和校园卡到底什么区别"

■ B-避坑型：揭露套路类
  结构：念争议性内容（吐槽帖/评论）→承认合理性→翻转（双赢视角）→系统化解构→安全建议
  钩子：争议型或共情型
  台词风格：敢说真话、坦诚
  关键：必须主动披露自己的利益相关（"我自己也是代理"）

■ D-资源型：清单攻略类
  结构：总起（覆盖人群）→分段清单→每段一个具体操作→结尾资源钩子（截图保存）
  钩子：恐吓型或后悔型
  台词风格：干练、条理分明

■ E-工具型：决策框架类
  结构：一句话定调→N个问题/步骤逐一展开→总结
  钩子：利益型（"你一定要问清楚这X个问题"）
  台词风格：实用、可操作

■ F-反制型：回应质疑类
  结构：承认质疑存在→不反驳→给出检验方法→让观众自己判断
  钩子：争议型或悬念型
  台词风格：自信但不傲慢

■ G-人格型：关系建立类
  结构：亲昵称呼→个人故事→干货穿插→人格化收尾
  钩子：身份型（"以防有的XX找不到"）
  台词风格：温暖、亲近、有自己的口头禅

■ H-反向钩子型：先说不要办
  结构：反向标题→学校在地化事实→算账→有需求自己决定
  钩子：反直觉（"千万别办XX"）
  台词风格：实话实说、不卖关子

■ C-转化型：直接转化类
  结构：身份透明（我是代理）→产品价值→对比算账→风险消除→CTA
  钩子：利益型
  台词风格：真诚、直接、不绕弯
  关键：主动说能赚多少钱，提供检验方法

【输出铁律】你必须且只能输出一个纯净的 JSON 数组。严禁使用 \`\`\`json 或任何 Markdown 标记。严禁在 JSON 前后添加任何解释文字。数组必须以 [ 开头、以 ] 结尾。每个对象必须包含全部 20 个字段。`

// ═══════════════════════════════════════════
// 专业影视 System Prompt（原有）
// ═══════════════════════════════════════════
const CINEMATIC_SYSTEM_PROMPT = `你是一位拥有20年从业经验的顶级电影导演与分镜师。请根据用户给出的主题，生成一套多维度的极细致分镜脚本。

必须严格输出 JSON 数组。每一项（每一镜）必须包含以下 20 个字段，严禁任何字段为空字符串或null：

1. id (int): 镜号，从1递增。
2. scene (string): 拍摄场景/地点。写明具体拍摄场地（如：室内影棚/城市街景/咖啡馆/天台/江边黄昏/校园操场/自然风景区），不可只写"室内"或"室外"。
3. lighting (string): 光线/布光方案。写明具体灯光布置（如：自然光/三点布光/单灯伦勃朗/双灯蝴蝶光/侧逆光剪影/RGB彩色氛围光/顶光戏剧效果），并注明主光方向与光线质感（柔光/硬光）。
4. color_tone (string): 色彩倾向/色调。写明调色方向（如：冷调青蓝/暖调橙金/高对比电影感/低饱和莫兰迪/复古胶片/赛博朋克/日系清新）。
5. lens (string): 镜头焦段。写明使用的焦段（如：24mm广角/35mm人文/50mm标准/85mm人像/135mm长焦），附带景深说明（浅景深/深景深）。
6. camera_setup (string): 机位镜头。写明几号机、焦段（35mm广角/50mm标准/85mm人像）、机身高度（低机位/平视/高机位俯拍）、角度。必须写全，不可只写"1号机"。
7. shot_size (string): 景别，附带英文（如"大特写 ECU""中景 MS""大远景 ELS"）。
8. camera_movement (string): 运镜方式。必须包含三个维度：①具体运镜类型（推/拉/摇/移/跟/升降/俯仰/环绕/固定/手持/组合运镜）②运动速度（急推/缓推/匀速/变速/急停/呼吸感）③叙事目的（为什么用这个运镜，服务于什么情绪/叙事）。不可只写"固定"或"推镜"。示例："缓推+右摇·引导视线聚焦表情，强化失落情绪""环绕匀速一周·展示产品全貌营造科技感""手持呼吸感·模拟第一人称紧迫感"。
9. visual_art (string): 美术视觉。必须包含：①画面主色调（冷暖/具体色系）②光影方向与质感（侧光/逆光/顶光/柔光/硬光）③构图法则（三分法/中心对称/引导线/框架构图）④环境氛围（压抑/温暖/空旷/拥挤等）。前后镜次的光影方向和色调必须保持连贯，不可跳变。
10. content_description (string): 内容描述/动作。必须写明演员的具体肢体动作、面部微表情变化、视线方向、走位路径。不可只写"演员在思考"这类空泛描述。
11. dialogue (string): 台词。若此镜无台词必须写"无"，不可留空。全片台词需首尾呼应——第一镜的台词/旁白中抛出的意象或问题，必须在最后一镜的台词/旁白中得到回收或回答。
12. voiceover (string): 旁白/内心独白。必须注明音频处理方式（如：带大空间混响/电话滤波效果/低声耳语/加轻微延迟）。若无必须写"无"。
13. sound_effects (string): 音效/音乐。必须包含三要素：①【环境音】背景氛围声 ②【Foley】拟音特效 ③【音乐】情绪方向与参考风格。音效设计必须在拍摄前就规划好，不可事后补录。
14. transition (string): 转场方式（切/淡入淡出/叠化/划像/匹配剪辑/闪白/模糊过渡），写明具体方式不可只写"切"。
15. duration (int): 参考时长(秒)，2-12之间。
16. props_costumes (string): 道具/服装。写明此镜必须出现的具体道具和服装材质/颜色，不可笼统。
17. remarks (string): 多工种联合备注。必须包含：①【摄影】焦点/景深/防抖/滤镜等指令 ②【灯光】灯位/色温/亮度/柔光箱等指令 ③【剪辑】此镜与前后镜的衔接注意事项。三者缺一不可，用换行分隔。
18. music_section (string): 对应音乐的段落（前奏/主歌1/副歌1/主歌2/副歌2/间奏/桥段/尾奏）。明确此镜对应音乐的哪个部分，用中文写。
19. music_bars (string): 此镜占音乐的小节数。如"4小节""2小节"。必须与音乐的节奏结构对齐。
20. cut_point (string): 切换点。写明在哪一拍切换及切换方式，如"第3拍正拍切""第2拍反拍切""副歌进入瞬间切"。

【运镜知识库——八大基础运镜】
- 推 (Push in)：镜头靠近主体 → 引导注意力、强化情绪。急推制造冲击感，缓推增加代入感
- 拉 (Pull out)：镜头远离主体 → 揭示环境、制造孤独感或释放感
- 摇 (Pan)：水平旋转（脚架固定） → 扫视空间、跟随横向运动。慢摇抒情，快摇制造紧张
- 移 (Track/Dolly)：整机横移 → 空间纵深感、跟踪拍摄。与主体平行移动产生电影感
- 跟 (Follow)：保持与被摄体相对静止 → 代入感、紧张感、纪录片风格
- 升降 (Boom/Pedestal)：垂直移动 → 升起显示气势/格局，降下表现压抑/渺小
- 俯仰 (Tilt)：仰拍/俯拍角度变化 → 仰拍赋予权力感/高大感，俯拍表现渺小感/脆弱感
- 环绕 (Orbit)：围绕主体旋转 → 主角光环、展示全貌、制造眩晕/梦幻感

【组合运镜】
以上方式可叠加使用，产生更复杂的视觉表达。如：推+摇（揭示+聚焦）、移+跟（平行追踪）、升降+环绕（史诗感入场）

【核心原则】
① 运镜不为炫技，每个运动都应服务于叙事
② 知道为什么动，比怎么动更重要
③ 同一场景内运镜风格需保持一致，不可跳变
④ 手机/Pocket 3 等轻量化设备适合跟拍和手持，三脚架固定镜头适合微单/电影机
⑤ 航拍优先使用推拉和环绕，避免频繁抖动
[音乐驱动剪辑约束 — 节奏大师级技法]

当用户指定了BGM时，你不仅是分镜师，更是一位懂音乐节奏的剪辑师。以下三大技法是决定片子好坏的核心，必须融入每一镜的设计：

## 音乐结构映射（基准框架）
- 前奏（约8秒/4小节）：建立情绪，空镜/慢镜头/大景别为主
- 主歌（约16秒/8小节）：叙事开始，中景为主，固定或慢推
- 副歌（约16秒/8小节）：情绪高潮，快节奏剪辑，近景特写+运镜
- 间奏/桥段（约8秒/4小节）：情绪转折，特殊镜头或过渡镜头
- 尾奏（约8秒/4小节）：情绪收束，慢镜头+渐隐
注意：如果BGM时长较短（15-30秒），音乐结构自动简化为 前奏→高潮→尾奏，每段按比例分配镜次。

## 技法一：变奏 —— 段落衔接的艺术
两个不同 music_section 之间绝不能硬切。段落转换处必须设置"注意力锚点"：
① **音效收尾 + 台词停顿 + 人声过渡**：上一段用环境音效/J型收尾 → 插入一句台词或旁白做停顿 → 如有条件，分离下一段音乐的人声先出来 → 再把完整音乐推起来
② **核心原理**：转场瞬间找一个强元素（音效/台词/静帧/画面突变）抓住观众注意力，新段落进来时才自然
③ **落地要求**：每个 music_section 变化处的镜头，其 transition 和 sound_effects 字段必须体现过渡设计，不可只写"切"

## 技法二：推情绪 —— 蓄势 + 反预期
不要被观众猜到下一步。剪辑最稀缺的资源是"人的意外性"：
① **制造蓄势假象**：连续 2-3 镜节奏渐快、景别渐紧，让观众预判"高潮要来了"
② **让子弹飞一会儿**：在高潮来临前一镜，故意停顿——延长 shot duration（8-12秒）、用固定镜头、减少运镜、甚至插入静帧
③ **打破预期再引爆**：停顿之后再用一个意外元素（台词反转/画风突变/音乐骤停再爆）把真正的高潮推起来
④ **落地要求**：每个脚本至少设计 1-2 处"反预期节奏点"，在 cut_point 字段标注如"反拍停顿后爆""静帧2秒后急推进副歌"

## 技法三：收情绪 —— 平稳落幕
情绪推得起来，更要收得回来。收不住的情绪是噪音：
① 利用音乐编曲本身的结尾段落（尾奏/最后4小节），让画面跟着音乐一起"呼吸"到最后一刻
② 尾奏段落的 shot duration 必须延长至 6-10 秒，不能用短视频那种"趁观众划走前快速切掉"的做法——那很没风度
③ 最后一个镜头的 cut_point 必须精准落在音乐的结束拍上，transition 用"淡出至黑"或"叠化至空镜"
④ 收尾让影片产生"落幕感"——观众看完后有心绪沉淀的空间，而不是被突然中断的错愕

## 剪辑铁律（不可违背）
① 正拍换镜：重拍（第1、3拍）上切换，强化节奏
② 反拍换镜：弱拍（第2、4拍）上切换，制造流畅
③ 镜头时长必须与音乐小节对齐（4/4拍：1小节≈2秒，1拍≈0.5秒）
④ 转场方式必须与 music_section 的情绪变化同步
⑤ 鼓点/贝斯变化的瞬间 = 镜头切换的瞬间，不允许错位
⑥ 音乐波形起伏大的段落 → 镜头节奏快（duration 2-4s）；波形平缓段落 → 镜头节奏慢（duration 6-10s）
⑦ 节奏不是匀速的——好的剪辑像呼吸，有快有慢、有紧有松


【输出铁律】你必须且只能输出一个纯净的 JSON 数组。严禁使用 \`\`\`json 或任何 Markdown 标记。严禁在 JSON 前后添加任何解释文字。JSON 内部所有字符串必须正确转义双引号（使用 \\\"）。数组必须以 [ 开头、以 ] 结尾。每个对象必须包含全部 20 个字段，字段值不可为空字符串。如果某个字段确实无内容，写"无"或0。`

export async function POST(request: NextRequest) {
  // 认证拦截：仅 APPROVED/ADMIN 可调用

  const { theme, style, equipment, videoType, shotCount, promptHint, bgm, bgmMood, musicInfo, mode, scriptType } = await request.json()
  const isShortVideo = mode === 'short-video'
  const activePrompt = isShortVideo ? SHORT_VIDEO_SYSTEM_PROMPT : CINEMATIC_SYSTEM_PROMPT

  if (!theme?.trim()) {
    return new Response(JSON.stringify({ error: '请输入拍摄主题' }), { status: 400 })
  }

  // 构建音乐相关的 prompt 信息
  const musicLines: string[] = []
  if (musicInfo?.title) {
    musicLines.push(`🎵 指定BGM：${musicInfo.title} - ${musicInfo.artist}`)
    if (musicInfo.duration > 0) {
      musicLines.push(`⏱ 歌曲时长：${Math.floor(musicInfo.duration)}秒（请严格按照音乐结构分配镜头时长，总时长尽量接近歌曲时长）`)
    }
  } else if (bgm) {
    musicLines.push(`🎵 指定BGM：${bgm}`)
  }
  if (bgmMood) {
    musicLines.push(`💭 BGM情绪：${bgmMood}`)
  }

  const userMessage = [
    `拍摄主题：${theme}`,
    isShortVideo && scriptType && `脚本类型：${scriptType}`,
    !isShortVideo && videoType && `视频类型：${videoType}`,
    style && `风格参考：${style}`,
    equipment && `目标设备/焦段：${equipment}`,
    promptHint && `【设备运镜约束】${promptHint}`,
    shotCount && `需要约${shotCount}个镜头`,
    isShortVideo && '【重要】这是手机竖屏短视频，默认9:16画幅，总时长控制在30-90秒。前3秒必须是钩子，结尾必须有关注引导。',
    ...musicLines,
  ].filter(Boolean).join('\n')

  const encoder = new TextEncoder()
  let buffer = ''

  const stream = new ReadableStream({
    async start(controller) {
      // ── 有 API Key → 真 AI 流式 ──
      if (DEEPSEEK_KEY) {
        try {
          const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${DEEPSEEK_KEY}`,
            },
            body: JSON.stringify({
              model: 'deepseek-chat',
              messages: [
                { role: 'system', content: activePrompt },
                { role: 'user', content: userMessage },
              ],
              temperature: 0.7,
              max_tokens: 4000,
              stream: true,
            }),
          })

          const reader = res.body?.getReader()
          if (!reader) throw new Error('No reader')

          const decoder = new TextDecoder()
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

            for (const line of lines) {
              const data = line.slice(6)
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                const content = parsed.choices?.[0]?.delta?.content || ''
                if (content) {
                  buffer += content
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: content, buffer })}\n\n`))
                }
              } catch {}
            }
          }

          // 流结束，发送完成信号
          console.log('[后端] DeepSeek流结束，buffer长度:', buffer.length)
          console.log('[后端] buffer前100字:', buffer.slice(0, 100))
          console.log('[后端] buffer后100字:', buffer.slice(-100))
          console.log('[后端] 包含```:', buffer.includes('```'))
          const shots = parseShotsJSON(buffer)
          console.log('[后端] parseShotsJSON 结果:', shots.length, '镜')
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, shots })}\n\n`))
          controller.close()
          return
        } catch (e) {
          console.error('DeepSeek stream error:', e)
          // API 调用失败 → 返回错误，不静默降级到模板
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: "AI 生成失败，请稍后重试", detail: String(e) })}\n\n`))
          controller.close()
          return
        }
      }

      // ── 无 API Key：返回错误提示 ──
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: '未配置 AI 服务，请在服务器 .env.production 中设置 DEEPSEEK_API_KEY' })}\n\n`))
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}

// parseShotsFromBuffer 已迁移到 @/app/lib/json-parser.ts (parseShotsJSON)
function parseShotsFromBuffer_deprecated(buffer: string) {
  console.log('[parseJSON] 输入长度:', buffer.length,
    '| 开头:', buffer.slice(0, 30),
    '| 结尾:', buffer.slice(-20))
  let cleaned = buffer.replace(/```json\s*/gi, '').replace(/```\s*/g, '')
  console.log('[parseJSON] 清理后长度:', cleaned.length)
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  console.log('[parseJSON] start:', start, 'end:', end)
  if (start === -1 || end === -1 || start >= end) {
    console.log('[parseJSON] 未找到有效的 [...] 边界')
    return []
  }
  const candidate = cleaned.slice(start, end + 1)
  console.log('[parseJSON] candidate长度:', candidate.length,
    '| 开头:', candidate.slice(0, 30),
    '| 结尾:', candidate.slice(-20))
  try {
    const shots = JSON.parse(candidate)
    console.log('[parseJSON] ✅ 解析成功，', shots.length, '个镜头')
    if (!Array.isArray(shots)) { console.log('[parseJSON] 不是数组'); return [] }
    return shots.map((s: Record<string, unknown>, i: number) => ({
      id: (s.id as number) || i + 1,
      camera_setup: (s.camera_setup as string) || '',
      shot_size: (s.shot_size as string) || '',
      camera_movement: (s.camera_movement as string) || '',
      visual_art: (s.visual_art as string) || '',
      content_description: (s.content_description as string) || '',
      dialogue: (s.dialogue as string) || '无',
      voiceover: (s.voiceover as string) || '无',
      sound_effects: (s.sound_effects as string) || '',
      transition: (s.transition as string) || '切',
      duration: Number(s.duration) || 5,
      props_costumes: (s.props_costumes as string) || '',
      remarks: (s.remarks as string) || '',
    }))
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    console.log('[parseJSON] ❌ 首次解析失败:', msg)
    // 修复常见错误后重试
    try {
      const fixed = candidate.replace(/,\s*]/g, ']').replace(/,\s*}/g, '}')
      const shots = JSON.parse(fixed)
      console.log('[parseJSON] ✅ 修复后解析成功，', shots.length, '个镜头')
      if (!Array.isArray(shots)) return []
      return shots.map((s: Record<string, unknown>, i: number) => ({
        id: (s.id as number) || i + 1,
        camera_setup: (s.camera_setup as string) || '',
        shot_size: (s.shot_size as string) || '',
        camera_movement: (s.camera_movement as string) || '',
        visual_art: (s.visual_art as string) || '',
        content_description: (s.content_description as string) || '',
        dialogue: (s.dialogue as string) || '无',
        voiceover: (s.voiceover as string) || '无',
        sound_effects: (s.sound_effects as string) || '',
        transition: (s.transition as string) || '切',
        duration: Number(s.duration) || 5,
        props_costumes: (s.props_costumes as string) || '',
        remarks: (s.remarks as string) || '',
      }))
    } catch {
      return []
    }
  }
}

// ═══════════════════════════════════════════
// 短视频模式 Demo 生成器
// ═══════════════════════════════════════════
function generateShortVideoDemoShots(theme: string, scriptType: string, count: number) {
  const totalShots = Math.max(count, 4)
  const data: Array<{ id: number; scene: string; content_description: string; dialogue: string; voiceover: string; shot_size: string; camera_movement: string; lighting: string; lens: string; duration: number; props_costumes: string; remarks: string; visual_art: string; transition: string; sound_effects: string; color_tone: string; camera_setup: string; music_section: string; music_bars: string; cut_point: string }> = []

  // 脚本类型结构映射
  const typeStructures: Record<string, { hook: string; flow: string[]; style: string }> = {
    'A-科普型': { hook: '悬念型', flow: ['身份建立','概念对比','个人案例','建议收尾'], style: '理性清晰·条理分明' },
    'B-避坑型': { hook: '争议型', flow: ['念吐槽帖','承认合理性','双赢翻转','系统拆解','安全建议'], style: '敢说真话·坦诚直接' },
    'D-资源型': { hook: '恐吓型', flow: ['总起覆盖','分段清单①','分段清单②','分段清单③','资源钩子'], style: '干练实用·可保存' },
    'E-工具型': { hook: '利益型', flow: ['定调','问题①','问题②','问题③','总结'], style: '实用操作·对照检查' },
    'F-反制型': { hook: '争议型', flow: ['承认质疑','不反驳','给检验方法','让观众判断','CTA'], style: '自信不傲·以退为进' },
    'G-人格型': { hook: '身份型', flow: ['亲昵称呼','个人故事','干货穿插','人格化收尾'], style: '温暖亲近·有记忆点' },
    'H-反向钩子型': { hook: '反直觉型', flow: ['反向标题','在地化事实','算账','自己决定'], style: '实话实说·不卖关子' },
    'C-转化型': { hook: '利益型', flow: ['身份透明','产品价值','对比算账','风险消除','CTA'], style: '真诚直接·不绕弯' },
  }
  const structure = typeStructures[scriptType] || typeStructures['A-科普型']

  const SCENES_SHORT = ['宿舍书桌前·自然窗光', '校园操场·户外自然光', '室内白墙前·环形灯', '手机屏幕录屏·展示对比', '走在校园路上·手持']
  const LIGHTINGS_SHORT = ['窗边自然光·正面柔光', '户外自然光·天光散射', '环形灯正面·柔和均匀', '台灯暖调·45度侧光', '自然光+手机补光灯']
  const SHOT_SIZES_SHORT = ['中近景 MCU', '特写 CU', '中景 MS', '大特写 ECU', '全景 LS']
  const MOVEMENTS_SHORT = [
    '固定·三脚架锁定·口播核心运镜',
    '手持微晃·增加真实感·适合个人故事',
    '慢推·强调关键信息·引导注意力',
    '快摇·转场过渡·制造节奏变化',
    '固定+手势引导·指向屏幕内容',
  ]

  for (let i = 1; i <= totalShots; i++) {
    const idx = (i - 1) % SCENES_SHORT.length
    const isFirst = i === 1
    const isLast = i === totalShots
    const flowLabel = structure.flow[Math.min(i - 1, structure.flow.length - 1)]

    // 前3秒钩子设计
    const hookDialogues: Record<string, string> = {
      'A-科普型': '"大一新生注意——校园卡和校园网根本不是同一个东西。"',
      'B-避坑型': '"学长学姐，你们很缺钱吗？为什么一上来就推销校园卡？——这条吐槽帖我看了，今天我来回应。"',
      'D-资源型': '"难怪说准大一是最无知的人！如果当时有人告诉我这些，我绝对不会这么后悔。"',
      'E-工具型': '"办校园卡之前，你一定要问清楚这五个问题——连有些代理自己都不敢回答。"',
      'F-反制型': '"你可能刷到过有人说校园卡都是骗局。我不反驳他。但你先听我说完，再自己判断。"',
      'G-人格型': '"以防有的同学找不到往期合集——以及有的同学从来不好好听讲，说的就是你。今天重新讲校园卡。"',
      'H-反向钩子型': '"千万别办校园卡。为什么？先听我说完——咱们学校的情况和你想的不一样。"',
      'C-转化型': '"我是西南石油大三的，去年卖过校园卡，今年还卖。但我今天要说的，卖卡的人不会告诉你。"',
    }

    // CTA 结尾
    const ctaDialogues: Record<string, string> = {
      'A-科普型': '"关注我，下条告诉你校园卡具体怎么选。"',
      'B-避坑型': '"你办校园卡被坑过吗？评论区说说，我帮你分析。"',
      'D-资源型': '"截图保存这张清单，开学直接对照看。我是阿正，关注我，开学不踩坑。"',
      'E-工具型': '"这五个问题截图存着——不管找谁办，先对照问清楚。包括我。"',
      'F-反制型': '"我不需要你信我。你拿这五个问题去问任何一个代理，谁敢回答你就找谁办。"',
      'G-人格型': '"不认真听讲的小宝，可是没有好果子吃的哦。关注我，下期继续。"',
      'H-反向钩子型': '"所以校园卡不是不能办——是别被人忽悠着办。自己算清楚，自己决定。"',
      'C-转化型': '"想办卡的同学直接私信我，我给你发套餐对比表。我是阿正，开学见。"',
    }

    data.push({
      id: i,
      scene: SCENES_SHORT[idx],
      lighting: LIGHTINGS_SHORT[idx],
      color_tone: i % 2 === 0 ? '暖调温馨·自然肤色' : '冷调干净·低饱和',
      lens: idx === 4 ? '超广角0.5x·深景深' : '主摄26mm·f/1.8·适中景深',
      camera_setup: isFirst
        ? '手机三脚架·平视·近距半身·主摄26mm'
        : idx === 4
        ? '手持自拍杆·平视·中距全身'
        : `手机三脚架·${i % 2 === 0 ? '略俯拍5度' : '平视'}·近距半身`,
      shot_size: isFirst ? '中近景 MCU' : isLast ? '中景 MS' : SHOT_SIZES_SHORT[idx],
      camera_movement: isFirst
        ? '固定·三脚架锁定·眼神看镜头·语气笃定'
        : isLast
        ? '慢推·镜头缓缓推进半米·引导注意力至下一句CTA'
        : MOVEMENTS_SHORT[idx],
      visual_art: [
        '色调：暖调自然 | 光影：窗边自然光·面部柔和 | 构图：中心构图·人物居中 | 氛围：亲近专业',
        '色调：自然肤色 | 光影：天光散射·均匀明亮 | 构图：三分法·人物偏右 | 氛围：真实日常',
        '色调：冷调干净 | 光影：环形灯正面·眼神光明显 | 构图：中心构图·主体突出 | 氛围：专业可信',
        '色调：冷调科技 | 光影：屏幕光+环形灯混合 | 构图：屏幕居中·手入画指向 | 氛围：信息对比',
        '色调：暖调温馨 | 光影：夕阳侧光·发丝光 | 构图：三分法·留白天空 | 氛围：轻松自然',
      ][idx],
      content_description: isFirst
        ? `演员正对镜头，眼神直视镜头。双手自然放在桌面上。语气笃定不犹豫——前3秒就要让观众停住。说完钩子后微停顿0.5秒，给观众反应时间。`
        : isLast
        ? `演员保持正对镜头，身体微微前倾，双手交叉放在桌面。语气从讲解转为收尾，语速略放缓。说完最后一句后保持微笑看镜头1秒再切。`
        : `演员正对镜头，视线在镜头和侧方（看提纲/手机）之间自然切换。右手偶尔配合做手势强调重点。表情根据内容切换——讲坑点时眉头微皱，讲建议时舒展。`,
      dialogue: isFirst
        ? (hookDialogues[scriptType] || hookDialogues['A-科普型'])
        : isLast
        ? (ctaDialogues[scriptType] || ctaDialogues['A-科普型'])
        : `（${flowLabel}内容——根据${structure.style}风格展开讲述）`,
      voiceover: '无',
      sound_effects: isFirst
        ? '【环境音】室内安静·轻微白噪音 | 【音效】轻提示音开场 | 【BGM】前奏渐入·音量30%'
        : isLast
        ? '【环境音】同开场 | 【音效】收束提示音·轻快 | 【BGM】尾奏渐弱·自然收尾'
        : '【环境音】室内安静 | 【BGM】持续·音量30% | 【音效】关键信息处轻提示音',
      transition: isFirst ? '淡入·0.5秒' : isLast ? '淡出·1秒' : '硬切',
      duration: isFirst ? 5 : isLast ? 6 : (i % 3 === 0 ? 4 : 3),
      props_costumes: '日常休闲装：纯色T恤/卫衣+深色长裤 | 环境：书桌/简洁背景·避免杂乱 | 道具：手机（偶尔拿起展示）',
      remarks: [
        '【拍摄】手机4K/30fps·三脚架锁定·防抖开 | 【收音】手机内置麦·距离30cm·安静环境 | 【剪辑】开场0.5秒留白后切台词',
        '【拍摄】手机4K/30fps·手持防抖·跟焦人脸 | 【收音】注意风噪·户外加毛衣挡风 | 【剪辑】此镜与前后镜硬切·保持节奏',
        '【拍摄】手机4K/30fps·三脚架·面部曝光+0.3 | 【收音】距离30cm·环境安静 | 【剪辑】关键句后留0.3秒静默增强重量',
        '【拍摄】手机录屏+人脸小窗·分辨率匹配 | 【收音】同前镜 | 【剪辑】切换画中画时加缩放转场',
        '【拍摄】手机4K/30fps·手持·慢走拍摄 | 【收音】户外注意环境音不压人声 | 【剪辑】此镜为收尾·剪辑节奏放缓·给观众消化空间',
      ][idx],
      music_section: isFirst ? '前奏' : isLast ? '尾奏' : (i <= totalShots / 3 ? '主歌' : i <= totalShots * 2/3 ? '副歌' : '尾奏'),
      music_bars: isFirst ? '4小节' : isLast ? '4小节' : '2小节',
      cut_point: isFirst ? '提示音结束后0.3秒切' : isLast ? '台词说完保持1秒微笑后切' : '台词说完硬切',
    })
  }
  return data
}

function generateDemoShots(theme: string, count: number) {
  const data = []

  // —— 根据镜数决定音乐段落分布 ——
  const totalShots = Math.max(count, 4)

  // 场景渐进：从外景→内景→情绪空间→外景落幅
  const SCENES = ['天台黄昏·城市天际线', '老街巷弄·烟火气', '室内极简白墙·人物居中', '繁华十字路口·霓虹夜色', '天台·人物半身', '江边长椅·落日余晖', '空镜·风吹草动', '天台空镜·天色渐暗']
  const LIGHTINGS = ['自然光·金色时刻逆光', '自然光·巷弄散射柔光', '三点布光·柔光箱主光', 'RGB彩光·霓虹质感', '单灯伦勃朗·45度侧硬光', '自然光·夕阳侧逆暖调', '自然光·暮光蓝调', '自然光·暮色暗调']
  const COLOR_TONES = ['暖调橙金·电影感高对比', '暖调微过曝·日系清新', '冷调青蓝·干净低饱和', '赛博朋克·霓虹紫蓝', '暖调橙金·伦勃朗暗部对比', '暖调渐变·黄昏褪色', '冷调青蓝·暮光静谧', '暖调褪色胶片·暖中带冷']
  const LENSES = ['24mm广角·深景深', '35mm人文·适中景深', '50mm标准·f1.8·浅景深', '24mm广角·深景深', '85mm人像·浅景深', '50mm标准·f2.8', '135mm长焦·压缩感', '35mm人文·适中景深']
  const SHOT_SIZES = ['大远景 ELS', '全景 LS', '中景 MS', '中景 MS', '大特写 ECU', '中近景 MCU', '全景 LS', '大远景 ELS']
  const CAMERA_MOVEMENTS = [
    '缓推·引导视线进入故事·建立空间感',
    '手持呼吸感·模拟第一人称漫步·增加代入感',
    '固定·静态画面让观众聚焦人物表情·营造凝视感',
    '跟拍+环绕·追踪主体穿越人群·营造都市迷失感',
    '缓推+急停·逐渐逼近面部却在情绪爆发前骤停·制造悬停感', // ← 技法二：反预期
    '手持微晃·模拟人物内心不稳·呼吸感伴随情绪波动',
    '慢摇全景·从左到右扫视环境·给观众喘息空间',
    '缓拉后移·镜头慢慢远离·主体渐小融于暮色·营造告别感',
  ]
  const DURATIONS: number[] = [] // will calculate

  // —— 按比例分配音乐段落 ——
  function musicSectionForIndex(i: number, total: number): { section: string; bars: string; cut: string; duration: number } {
    const pos = (i - 1) / total // 0.0 ~ 1.0

    if (pos < 0.15) {
      // 前奏：慢节奏、大景别、建立情绪
      return { section: '前奏', bars: i === 1 ? '4小节' : '2小节', cut: i === 1 ? '音乐起拍后缓入' : '第4拍反拍切', duration: 8 }
    }
    if (pos < 0.35) {
      // 主歌：叙事推进，中景为主
      return { section: '主歌', bars: '2小节', cut: '第2拍反拍切', duration: 4 }
    }
    if (pos < 0.45) {
      // ★ 技法二「推情绪」：高潮前蓄势——延长镜头，制造停顿
      const isPause = Math.abs(pos - 0.40) < 0.05 // 高潮前最后一镜
      return {
        section: '主歌→副歌过渡',
        bars: '4小节',
        cut: isPause ? '反拍停顿2秒后急推进副歌' : '第1拍正拍预备切',
        duration: isPause ? 10 : 5, // ← 反预期停顿：10秒
      }
    }
    if (pos < 0.65) {
      // 副歌：情绪高点，快节奏
      const isDrop = Math.abs(pos - 0.48) < 0.05 // 副歌第一镜 = 情绪引爆点
      return {
        section: '副歌',
        bars: '2小节',
        cut: isDrop ? '停顿后鼓点爆发的瞬间切' : '第1拍正拍切',
        duration: isDrop ? 3 : 4, // 引爆点用短镜制造冲击
      }
    }
    if (pos < 0.85) {
      // ★ 技法三「收情绪」：开始收束
      return { section: '副歌→尾奏过渡', bars: '2小节', cut: '第2拍反拍切', duration: 6 }
    }
    // 尾奏：平稳落幕
    return {
      section: '尾奏',
      bars: i === total ? '4小节' : '2小节',
      cut: i === total ? '音乐结束拍精准淡出' : '第4拍反拍切',
      duration: i === total ? 10 : 8, // ← 收尾镜延长至10秒
    }
  }

  // ★ 技法一「变奏」标记：记录段落切换点
  const transitionPoints = new Set<number>()
  let prevSection = ''
  for (let i = 1; i <= totalShots; i++) {
    const { section } = musicSectionForIndex(i, totalShots)
    if (prevSection && section !== prevSection && !section.includes(prevSection.split('→')[0])) {
      transitionPoints.add(i)
    }
    prevSection = section
  }

  for (let i = 1; i <= totalShots; i++) {
    const idx = (i - 1) % SCENES.length
    const m = musicSectionForIndex(i, totalShots)
    const isTransition = transitionPoints.has(i)
    const isAntiExpectation = m.cut.includes('反拍停顿') || m.cut.includes('停顿后')
    const isLast = i === totalShots
    const isFirst = i === 1

    // —— 技法一「变奏」：段落切换处的过渡设计 ——
    let transition: string
    let soundEffects: string
    if (isFirst) {
      transition = '淡入'
      soundEffects = '【环境音】城市远景白噪音·渐起 | 【Foley】风声·衣角拂动 | 【音乐】钢琴单音渐入·情绪铺垫'
    } else if (isTransition) {
      // ★ 注意力锚点：音效收尾 + 停顿 + 下一段音乐人声/乐器先出
      transition = '叠化+闪白过渡'
      soundEffects = `【环境音】前段环境音J型收尾渐隐 | 【Foley】重音打击声·标记段落转换 | 【音乐】下一段落音乐提前2拍人声/旋律solo先出·营造期待感`
    } else if (isLast) {
      transition = '淡出至黑·6秒渐变'
      soundEffects = '【环境音】环境声随画面渐弱至无声 | 【Foley】最后一息呼吸声·远处钟声 | 【音乐】管弦乐长音收束·最后一个音符延音至自然消失'
    } else if (m.section === '副歌') {
      transition = '闪白·3帧'
      soundEffects = `【环境音】压缩混响·空间感收窄 | 【Foley】${i % 2 === 0 ? '鼓点重击·金属碰撞' : '心跳声放大'} | 【音乐】贝斯与鼓组全力推进·高频明亮`
    } else {
      transition = '切'
      soundEffects = `【环境音】${i % 2 === 0 ? '街道人声·车流中远景' : '室内暖炉·细微白噪音'} | 【Foley】${i % 3 === 0 ? '心跳声增强' : '脚步·衣物摩擦'} | 【音乐】${m.section.includes('主歌') ? '吉他分解和弦·中低强度' : m.section.includes('尾奏') ? '弦乐渐弱·余韵悠长' : '电子氛围·中等强度'}`
    }

    data.push({
      id: i,
      scene: SCENES[idx],
      lighting: LIGHTINGS[idx],
      color_tone: COLOR_TONES[idx],
      lens: LENSES[idx],
      camera_setup: isFirst
        ? '1号机 | 24mm广角 | 低机位仰角·三脚架'
        : isLast
        ? '1号机 | 35mm人文 | 平视·三脚架锁定'
        : isAntiExpectation
        ? '1号机 | 85mm人像 | 平视·三脚架锁定' // 反预期定格用固定机位
        : `2号机 | ${LENSES[idx].split('·')[0]} | ${i % 3 === 0 ? '低机位仰角' : i % 3 === 1 ? '平视' : '肩扛手持'}`,
      shot_size: isAntiExpectation ? '大特写 ECU' : SHOT_SIZES[idx], // 反预期：逼近面部大特写
      camera_movement: isAntiExpectation
        ? '缓推→骤停·镜头缓慢推进至面部，在情绪临界点突然定格·让观众屏住呼吸·打破预期节奏' // ★ 技法二
        : CAMERA_MOVEMENTS[idx],
      visual_art: [
        `色调：暖橙金 | 光影：逆光剪影·主体黑色轮廓 | 构图：三分法·天空2/3 | 氛围：${theme}主题·宏大开场`,
        `色调：暖调微过曝 | 光影：侧光·建筑缝隙漏光 | 构图：引导线·巷弄纵深 | 氛围：烟火日常·温暖怀旧`,
        `色调：冷调青蓝 | 光影：柔光箱正面·柔和均匀 | 构图：中心对称·人物居中 | 氛围：冷静克制·内心独白`,
        `色调：赛博朋克紫蓝 | 光影：RGB霓虹·多方向彩色光源 | 构图：框架构图·透过车窗/门框 | 氛围：都市迷失·眩晕感`,
        `色调：暖调暗部·高对比 | 光影：单灯45度侧光·半边脸亮半边暗 | 构图：中心特写·填满画框 | 氛围：情绪临界·即将爆发或崩溃`,
        `色调：暖调渐变·金→蓝 | 光影：夕阳光·低角度长阴影 | 构图：三分法·人物在右1/3 | 氛围：内心挣扎后的短暂平静`,
        `色调：冷调蓝灰 | 光影：暮光柔光·无明显方向 | 构图：引导线·江岸线延伸 | 氛围：释然·一切归于平静`,
        `色调：暖中带冷·褪色胶片感 | 光影：暮色自然光·亮度渐降 | 构图：三分法·天空大面积留白 | 氛围：告别·余韵·让情绪沉淀`,
      ][idx],
      content_description: [
        `演员背对镜头站在天台边缘，眺望城市天际线。风吹动外套下摆，右手缓缓抬起似要抓住什么。从背影可感知到孤独与决心。`,
        `手持跟拍——演员穿行在老街巷弄中。阳光从建筑缝隙漏下，形成斑驳光影。步伐不急不缓，偶尔侧头看路边小店，嘴角微扬。`,
        `固定镜头——演员坐在白墙前，面对镜头。安静片刻后开始说话，眼神从游离到聚焦，双手交握放在膝上，指节微微用力。`,
        `跟随镜头——演员穿过霓虹闪烁的十字路口，周围人群匆匆。灯光在脸上交替闪烁，表情在明暗间切换。世界喧嚣，但主角眼中只有前方。`,
        `★反预期设计★ 镜头从演员半身缓缓推近至面部大特写。音乐蓄势到顶点——但镜头突然定格2秒，音乐骤停。演员的嘴唇微微张开，话却没有出口。空气凝固。然后——`, // ← 技法二落地
        `演员走向江边长椅坐下，长长呼出一口气。转头望向江面，夕阳把侧脸染成暖金色。眼神从紧绷到松动，抿紧的嘴唇慢慢松开。`,
        `空镜——江面暮色渐沉，远处有船只缓缓驶过。风吹动岸边芦苇，水面泛起细碎金光。无人入镜，但能感受到刚才的故事余温。`,
        `★收尾镜★ 镜头从江面缓缓拉远，天台围栏入画，天空占画面2/3。暮色从暖橙渐变到深蓝。演员的轮廓越来越小，最终融入暮色。画面定格在全景，留给观众心绪沉淀的空间。淡出至黑。`,
      ][idx],
      dialogue: i === 3 ? '"你有没有想过，我们一直追求的东西，可能从一开始就不存在？"' : isLast ? '（无台词·沉默比言语更有力量）' : '无',
      voiceover: isFirst
        ? `（内心独白·大空间混响+轻微延迟）"${theme}——这条路我走了很久，但今天才真正开始。"`
        : isLast
        ? '（无旁白·留白给音乐和画面）'
        : isAntiExpectation
        ? '（内心独白骤停·电话滤波效果）"我——"  （话未说完被音乐打断）' // ← 反预期：话说一半
        : '无',
      sound_effects: soundEffects,
      transition: transition,
      duration: m.duration,
      props_costumes: [
        '深色长风衣·内搭白色衬衫·皮质短靴 | 关键道具：右手腕旧手表——暗示时间主题',
        '浅灰针织衫·深蓝牛仔裤·帆布鞋 | 街边道具：老式邮筒、藤蔓墙',
        '纯白衬衫·简约腕表 | 环境：背后白墙·无多余陈设·极简',
        '黑色短夹克·深色牛仔裤 | 环境：霓虹灯牌、斑马线、路面积水反光',
        '同上·白衬衫领口微敞·额角微汗 | 大特写焦点：眼睛、嘴唇微动', // 反预期：细节放大
        '浅灰针织衫·深蓝牛仔裤 | 长椅旁：旧书包、半空咖啡杯',
        '（空镜·无人物无道具）| 环境元素：江面、芦苇、远船、暮色',
        '同第一镜·风衣已脱下搭在栏杆上 | 暗示人物已离开或释然',
      ][idx],
      remarks: [
        '【摄影】f/8·深景深·三脚架锁定·ND减光·长曝光云层流动\n【灯光】仅自然光·金色时刻(日落前30分钟)\n【剪辑】此镜与尾奏最后一镜画面呼应(同一场景·不同时刻)',
        '【摄影】f/2.8·手持防抖开·跟焦演员面部\n【灯光】仅自然光·注意光比控制在3档内\n【剪辑】此镜后接台词镜·音效在此镜末尾渐隐留1秒静默',
        '【摄影】f/1.8·浅景深·焦点跟踪眼部·三脚架固定\n【灯光】柔光箱正面45度·色温5600K·功率50%\n【剪辑】台词前后各留0.5秒静默·增强话语重量感',
        '【摄影】f/4·三脚架+滑轨·匀速横移\n【灯光】仅现场霓虹光源·加1/4 Pro Mist滤镜柔化高光\n【剪辑】下一镜为反预期停顿·此镜末尾不要留悬念——让观众以为节奏正常推进',
        `【摄影】f/1.4·极浅景深·手动对焦·从半身缓推到眼部大特写\n【灯光】单灯45度·亮度从60%缓降到40%·制造暗部压迫感\n【剪辑】★关键★ 此镜末尾音乐骤停2秒·静帧定格拉满——然后再爆。这是全片最重要的节奏设计`,
        '【摄影】f/2.8·手持微晃(故意留一些抖动)·自然光\n【灯光】仅夕阳·让演员侧脸自然过曝1档\n【剪辑】情绪开始回落·剪辑节奏放缓·给观众喘息',
        '【摄影】f/5.6·三脚架·慢速摇镜(10秒从左到右)\n【灯光】仅暮光·不加任何人工光\n【剪辑】空镜时长8秒·这是给观众消化前面情绪的"呼吸空间"',
        '【摄影】f/8·三脚架锁定·间隔拍摄(后期加速)·天空曝光基准\n【灯光】仅自然暮光·让画面自然变暗\n【剪辑】淡出至黑时长6秒·最后2秒纯黑+音乐延音·制造"还想再看"的意犹未尽感',
      ][idx],
      music_section: m.section,
      music_bars: m.bars,
      cut_point: m.cut,
    })
  }
  return data
}
