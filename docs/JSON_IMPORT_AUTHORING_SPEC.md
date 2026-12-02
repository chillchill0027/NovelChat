# NovelChat 故事设定 JSON 导入写作规范（v1）

> **适用协议**：`schema_version: 1`  
> **适用端**：NovelChat Android（v2.1.1+）与 纯静态 Web / PWA（完全互通，一份 JSON 双端通用）  
> **参考样板**：[`advanced_story_import_shendiao_v1.json`](./advanced_story_import_shendiao_v1.json)（7 万字级完整实测剧本）  
> **机器校验 Schema**：[`advanced_story_import_v1.schema.json`](./advanced_story_import_v1.schema.json)

本规范既面向**手动编写故事设定文件的作者**，也可**整份投喂给任意大模型（DeepSeek / Gemini / Claude / ChatGPT）作为生成约束**，确保产出的 JSON 在 NovelChat「导入故事 → 高级接入」中**一次通过本地确定性校验（零 API 消耗）**，并在二代异步双轨引擎（`Narrator` + `StateKeeper`）中获得最佳剧情表现。

---

## 一、硬性校验红线（触发任一条即导入失败）

| 序号 | 约束项 | 硬性规则 |
| --- | --- | --- |
| 1 | **文件格式与编码** | UTF-8 纯 JSON 对象（根节点必须是 `{ ... }`）；禁止包含 ```` ```json ```` 代码块标记、注释或尾随逗号。 |
| 2 | **总字符上限** | 整份 JSON 文本总长度 **`≤ 80,000` 字符**（含空白与换行；大型剧本建议压缩缩进或控制在 65,000–75,000 字符内）。 |
| 3 | **协议版本** | `schema_version` 必须为整数 **`1`**（不可为字符串或 2）。 |
| 4 | **必填顶层对象** | `world_setting`（对象）和 `player`（对象）必填；`world_setting.name` 不能为空；`world_setting.description` 与 `world_setting.lore` 至少一项非空。 |
| 5 | **数量上限** | `npcs` 最多 **50** 位；`worldbook` 最多 **100** 条；`world_setting.character_fields` 最多 **40** 项；单个数组型列表最多 **30** 项；`custom` / `global_flags` / `relationship_notes` 最多 **24** 个键值。 |
| 6 | **主角与 NPC 实名唯一** | `player.name` 与所有 `npcs[].name` 必须是**具体真实姓名**，不可重名，且主角与 NPC 不能同名。严禁使用 `主角 / 玩家 / 我 / 你 / player / protagonist / mc / 路人 / 陌生人 / 邻居A / 店员 / 服务员 / 老板 / 店小二 / 掌柜 / 卖茶老汉 / 赶车汉子 / 胖商人 / 精瘦江湖客 / 道士 / 村妇 / 车夫` 等泛称或编号称呼。 |
| 7 | **开局人物闭环** | `opening.active_characters` 中列出的每个姓名**必须与 `npcs[].name` 完全一致**，且不得包含主角本人或远程联络人。 |
| 8 | **字段契约闭环** | `player.custom_attributes` 与 `npcs[].custom_attributes` 中的每一个 key，**必须先在 `world_setting.character_fields` 中声明**，且其值符合该字段的 `value_type`、数值上下限或 `options` 枚举；**严禁将原生内置字段写入 `custom_attributes`**（详见第四章）。 |
| 9 | **字段类型与枚举合法** | `character_fields[].key` 必须匹配正则 `^[a-z][a-z0-9_]{0,39}$`；`number` 字段必须满足 `min_value < max_value`（绝对值 ≤ `1,000,000`）；`choice` 字段必须提供非空 `options`；数值型内置字段不能改为非 `number` 类型。 |

---

## 二、顶层结构总览

推荐全程使用 `snake_case` 命名（解析器虽兼容部分 `camelCase` 别名，但不应依赖）：

```json
{
  "schema_version": 1,
  "world_setting": { ... },
  "player": { ... },
  "npcs": [ ... ],
  "worldbook": [ ... ],
  "opening": { ... }
}
```

| 顶层字段 | 类型 | 必填 | 职责边界 |
| --- | --- | --- | --- |
| `schema_version` | integer | 建议（固定 `1`） | 导入协议版本号。 |
| `world_setting` | object | **是** | 全局不变的世界观规则、叙事基调、禁区，以及整张角色卡的字段定义 `character_fields`。 |
| `player` | object | **是** | 主角的实名档案、长期动机/秘密（`lore`）、初始身心状态、初始物品与自定义字段初值。 |
| `npcs` | array | 否（≤ 50） | 初始已知的实名角色库（含口吻、代表台词、关系、秘密与初始状态）。 |
| `worldbook` | array | 否（≤ 100） | 按关键词按需触发检索的地点、势力、物品、人物深层资料与大事年表。 |
| `opening` | object | 否 | 故事第 0 轮（开局第一刻）的时间、地点、天气、现场描写、物理同场人物、待办与全局事实标记。 |

### 信息分层黄金原则（避免上下文膨胀与设定冲突）

- **全局每轮必遵守** → 放 `world_setting` 与 `world_setting.lore`（精炼，不堆砌细节）。
- **人物长期性格/动机/口吻/秘密** → 放 `player.lore` / `npcs[].lore`（不会被一两轮短期情绪覆盖）。
- **开局这一刻的即时身心/物品** → 放 `physical_state` / `mental_state` / `inventory`（随剧情动态变化）。
- **某个具体地点、宗门、法宝、历史事件、年表** → 拆成独立 `worldbook` 条目，靠 `keywords` 按需注入。
- **不要跨字段复制同一段长文本**；每条世界书必须可以脱离数组顺序被独立理解。

---

## 三、`world_setting` 世界设定规范

```json
"world_setting": {
  "name": "故事世界名称（必填，用于书架副标题与提示词）",
  "genre": "题材组合，如：经典武侠 / 江湖史诗 / 开放支线",
  "tech_level": "时代科技与生产力边界（写清能做什么、不能做什么）",
  "magic_level": "力量/武功/魔法体系层级，无则明写“无魔法、无超能力”",
  "tone": "氛围与文风基调",
  "forbidden": ["严禁引入的元素或叙事越界行为（列表）"],
  "description": "200~400 字可独立理解的世界观总览摘要",
  "lore": { ... },
  "character_fields": [ ... ]
}
```

### 3.1 `world_setting.lore` 详细字段

| 字段 | 类型 | 写作建议 |
| --- | --- | --- |
| `era` | string | 精确年代、历史节点与季节气候。 |
| `premise` | string | 故事成立的核心戏剧前提（1~3 句）。 |
| `history` | string | 直接影响当前局势的历史概要（细部拆到世界书）。 |
| `geography` | string | 宏观地理格局与主要区域方位关系。 |
| `cosmology` | string | 现实层级、生死/因果/时间规律。 |
| `society` | string | 社会阶层、门派/组织生态、日常秩序。 |
| `culture` | string | 礼俗、称谓、禁忌与时代审美。 |
| `politics` | string | 政权、势力割据与权力结构。 |
| `economy` | string | 货币体系、物价常识与交易规则。 |
| `law` | string | 律法、门规或江湖规矩及其执行代价。 |
| `religion` | string | 信仰、宗派观念及其社会影响。 |
| `languages` | string[] | 通用语、方言、黑话或书写系统。 |
| `calendar` | string | 历法、时辰/时间推进单位、节气或作息规律。 |
| `power_system` | string | 武功/魔法/特长体系的来源、修炼代价与上限边界。 |
| `technology_rules` | string | 工具/器械/通讯的能力边界。 |
| `factions` | string[] | 顶层阵营名录（各阵营细则另建 `organization` 世界书）。 |
| `conflicts` | string[] | 持续推动世界运转的核心结构性矛盾。 |
| `rules` | string[] | **核心因果与机制规则（极重要，见下方说明）**。 |
| `themes` | string[] | 故事母题（表达探索方向，不写死结局）。 |
| `narrative_style` | string | 叙事视角、文笔要求、节奏控制与对话风格要求。 |
| `custom` | object | 最多 24 个自定义键值（`string -> string`），用于补充无法归类的全局说明。 |

> **Engine V2 重点提示：`world_setting.lore.rules` 会被同时注入前台叙事者与后台状态记录员（`StateKeeper`）**  
> 引擎会提取 `lore.rules` 的**前 6 条**（每条截断至前 **140 字**）写入 `StateKeeper` 的 `【世界特殊状态规则（必须同步更新对应字段）】` 区块。  
> 因此：
> 1. 若剧本包含**特殊状态追踪机制**（如主线偏离计数、阵营声望阈值、暴露度升级规则），务必将其写在 `lore.rules` 的**前 6 条**内；
> 2. 每条控制在 **140 字以内**，并**直接点名对应的字段 `key`**（例如 `story_mode`、`destiny_nudges`）以及何时加减或切换取值。

---

## 四、`world_setting.character_fields` 角色卡字段规范（核心防错区）

`character_fields` 用于在不改任何代码的前提下，为不同题材定制整张角色卡（重命名内置字段、改范围/单位、控制首页展示、新增自定义属性、约束 AI 刷新节奏）。

- 省略该数组时，自动启用默认字段集；
- 填写**内置 `key`** = 覆盖该内置字段的显示名、描述、范围、单位、展示位置或刷新模式（无需重复抄写未修改的内置字段）；
- 填写**全新 `key`** = 注册新自定义字段，角色初值写在 `player.custom_attributes` 或 `npcs[].custom_attributes`。

### 4.1 单个字段定义结构

```json
{
  "key": "destiny_nudges",
  "label": "主线引流次数",
  "description": "偏离原著时已触发自然回归引导次数，达3次再偏离进自创江湖",
  "group": "status",
  "value_type": "number",
  "min_value": 0,
  "max_value": 3,
  "options": [],
  "default_value": "0",
  "unit": "次",
  "applies_to": "player",
  "display": "detail",
  "primary_for": "player",
  "update_mode": "dynamic",
  "order": 35
}
```

| 属性 | 类型 | 必填 | 允许值与限制 |
| --- | --- | --- | --- |
| `key` | string | **是** | 正则 `^[a-z][a-z0-9_]{0,39}$`（小写字母开头，仅含小写字母/数字/下划线，≤ 40 字符）。 |
| `label` | string | **是** | 界面显示名称，≤ 24 字符。 |
| `description` | string | 建议 | 写给 AI 的**判断规则**（而非复读名称）。**强烈建议 ≤ 55 字**（`StateKeeper` 提示词会截断前 60 字）。 |
| `group` | string | 否 | `identity`（身份）/ `profile`（档案）/ `ability`（能力）/ `status`（状态，默认）/ `relationship`（关系）。 |
| `value_type` | string | 否 | `number` / `text`（默认）/ `choice` / `list`（顿号分隔）。 |
| `min_value` / `max_value` | integer | `number` 必填 | 必须 `min_value < max_value`，范围 `[-1000000, 1000000]`。 |
| `options` | string[] | `choice` 必填 | 合法候选值列表（最多 30 项，每项 ≤ 120 字）。 |
| `default_value` | string | 建议 | 缺省初值，必须符合类型与范围/枚举（建议写成字符串，如 `"0"`）。 |
| `unit` | string | 否 | 显示单位，如 `点`、`成`、`%`、`次`、`阶`，≤ 12 字符。 |
| `applies_to` | string | 否 | `all`（默认）/ `player` / `npc`。 |
| `display` | string | 否 | `primary`（首页顶栏/侧边栏核心指标）/ `detail`（角色详情弹窗，默认）/ `hidden`（仅后台逻辑用，界面隐藏）。 |
| `primary_for` | string | 否 | `all`（默认）/ `player` / `npc`；仅在 `display: "primary"` 时决定在谁的卡片上置顶。 |
| `update_mode` | string | 否 | `dynamic`（即时状态，每轮可更新）/ `event`（长期变化，重大事件才更新，默认）/ `manual`（锁定，AI 不可改）。 |
| `order` | integer | 否 | 排序权重 `0..999`，数值越小越靠前。 |

### 4.2 原生内置 `key` 与存储槽位对照表（最常见报错来源！）

校验器严格区分「原生存储槽位」与「`custom_attributes` 槽位」。**若把原生字段错误塞进 `custom_attributes`，导入会直接报错 `没有对应的 character_fields 定义`！**

| 适用角色 | 原生内置 `key`（**禁止**写入该角色的 `custom_attributes`） | 实际初始值应填写的位置 |
| --- | --- | --- |
| **主角 (`player`)** | `name`, `age`, `gender`, `race`, `occupation`, `appearance`, `personality`, `background`, `skills`, `level`, `charm`, `action_skill`, `social_rank`, `luck`, `willpower`, `resilience`, `stamina`, `health`, `fatigue`, `hunger`, `pain`, `mood`, `stress`, `focus`, `current_thoughts`, `risk` | 对应填在 `player.*` 顶层、`player.physical_state.*`、`player.mental_state.*`（其中 `occupation` 对应 `player.class`，`risk` 对应兼容默认值 `0` 并在 `character_fields` 中重命名/设默认） |
| **NPC (`npcs[]`)** | `name`, `age`, `gender`, `race`, `occupation`, `appearance`, `personality`, `background`, `rarity`, `action_tendency`, `defense_threshold`, `relationship_status`, `hidden_clue`, `stamina`, `health`, `fatigue`, `hunger`, `pain`, `mood`, `stress`, `focus`, `current_thoughts`, `relationship_stage`, `favor`, `trust` | 对应填在 `npcs[].*` 顶层、`npcs[].physical_state.*`、`npcs[].mental_state.*`、`relationship_to_player` |
| **任意自定义新 `key`** | 不在上述内置列表中的所有新 key（如 `internal_force`, `martial_realm`, `sect`, `story_mode`, `destiny_nudges`） | **先在 `character_fields` 声明**，再把初值写入 `player.custom_attributes` / `npcs[].custom_attributes` |

> **特殊注意**：
> - `stamina`、`risk`、`stress` 是系统默认 `display: "primary"` 的 3 个首页指标。若你不想在首页显示 `stress`，请显式覆盖 `"key": "stress", "display": "detail"`，再把你想要的 3 个核心指标设为 `"display": "primary", "primary_for": "player"`（首页最多建议保持 **3 个** `primary` 指标，排版最紧凑美观）。
> - 所有数值型内置 key（`age / level / charm / action_skill / luck / willpower / resilience / action_tendency / defense_threshold / stamina / risk / favor / trust`）重写定义时，`value_type` **必须保持 `"number"`**。

### 4.3 Engine V2 实测调优铁律

1. **想让 AI 每轮主动跟踪的状态字段，务必设 `update_mode: "dynamic"`**：`StateKeeper` 仅将 `update_mode == "dynamic"` 且 `display != "hidden"` 的主角字段（最多 10 项）列出在每轮 `【当前状态】` 中。若设成 `"event"`，模型在常规回合很容易忽略它。
2. **`description` 严格控制在 40–55 字内**：`StateKeeper` 拼装字段说明时会做 `.take(60)` 截断，核心触发规则必须放在前 40 字。

---

## 五、`player` 与 `npcs` 角色档案规范

### 5.1 `player` 主角结构

```json
"player": {
  "name": "杨过",
  "age": 14,
  "gender": "男",
  "race": "人类",
  "class": "全真教清字辈弟子（孤傲少年）",
  "personality": "一句话高度凝练的性格核心（避免堆砌长文）",
  "background": "开局前已发生、塑造其当下处境的关键经历",
  "appearance": "他人一眼可见的体貌、衣着与神态特征",
  "skills": ["蛤蟆功（残篇）", "轻身机变", "察言观色"],
  "level": 2,
  "charm": 72,
  "action_skill": 34,
  "social_rank": "全真教外门弟子",
  "luck": 65,
  "willpower": 78,
  "resilience": 62,
  "custom_attributes": {
    "internal_force": "16",
    "martial_realm": "初窥门径",
    "sect": "全真教",
    "story_mode": "正史主线",
    "destiny_nudges": "0"
  },
  "lore": { ... },
  "physical_state": {
    "stamina": 85,
    "health": "良好",
    "injuries": [],
    "fatigue": "轻微",
    "hunger": "微饿",
    "pain": "无"
  },
  "mental_state": {
    "mood": "倔强隐忍",
    "stress": "偏高",
    "focus": "应对演武场刁难并寻找出路",
    "current_thoughts": "仅写主角此刻确实知道的内心念头，不可剧透未知秘密。"
  },
  "inventory": [
    {
      "name": "全真粗布道袍",
      "quantity": 1,
      "type": "衣物",
      "description": "略显宽大、袖口磨白的青灰道袍。",
      "origin": "重阳宫配发",
      "acquired_at": "三个月前"
    }
  ]
}
```

### 5.2 `npcs[]` 单个 NPC 结构

```json
{
  "name": "小龙女",
  "age": 18,
  "gender": "女",
  "race": "人类",
  "occupation": "古墓派第三代掌门",
  "personality": "清冷如冰、不谙世事，却极重承诺与师门之谊",
  "background": "自幼居于活死人墓，修习古墓玉女心经，常年以寒玉床练功、玉蜂浆为食。",
  "appearance": "白衣胜雪，肤光胜雪，清丽绝俗，眉目间带着久不见尘世的淡漠。",
  "relationship_to_player": "尚未相识（同在终南山）",
  "custom_attributes": {
    "internal_force": "78",
    "martial_realm": "一流高手",
    "sect": "古墓派"
  },
  "lore": {
    "aliases": ["龙姑娘", "姑姑"],
    "role": "核心女主 / 古墓师父",
    "pronouns": "她",
    "residence": "终南山后山活死人墓",
    "education": "古墓派林朝英一脉嫡传",
    "values": ["清心寡欲", "守诺如山", "远离尘俗纷争"],
    "goals": ["守住活死人墓", "防备师姐李莫愁抢夺玉女心经"],
    "motivations": ["恪守师父临终遗训"],
    "fears": ["孤独背叛与尘世虚伪"],
    "weaknesses": ["不识江湖险恶，遇情则执"],
    "secrets": ["古墓密室石棺中藏有王重阳所刻《九阴真经》残篇与破全真剑法机关"],
    "habits": ["喜卧悬空绳索", "轻拍玉蜂驱敌传信"],
    "speech_style": "言简意赅、语调平淡无波，不带世俗客套，喜直问本心",
    "sample_dialogues": [
      "你是谁？为何闯入我古墓地界？",
      "外面的规矩我不知晓，既答应了你，便不会改口。"
    ],
    "abilities": ["古墓轻功", "玉女剑法", "天罗地网势", "驱使玉蜂"],
    "knowledge": ["古墓机关", "全真教与古墓百年渊源"],
    "boundaries": ["绝不将《玉女心经》交予李莫愁", "不喜旁人虚言欺瞒"],
    "character_arc": "从冰封隔世逐步懂得人间情义，或在无主角介入时独自应对师姐与尘世风波。",
    "relationship_notes": {
      "孙婆婆": "古墓中相依为命的老仆，视若长辈。",
      "李莫愁": "叛出师门的同门师姐，觊觎《玉女心经》。"
    },
    "custom": {
      "兵器": "金铃索、淑女剑"
    }
  },
  "physical_state": { "stamina": 95, "health": "良好", "injuries": [], "fatigue": "无", "hunger": "不饿", "pain": "无" },
  "mental_state": { "mood": "清冷平静", "stress": "低", "focus": "静修并戒备后山异动", "current_thoughts": "近日山前喧嚣渐多，须防师姐寻来。" },
  "inventory": [
    { "name": "玉蜂针", "quantity": 12, "type": "暗器", "description": "细若牛毛的黄金毒针，淬有玉蜂毒。", "origin": "古墓传承", "acquired_at": "故事开始前" }
  ]
}
```

> **强烈建议为每位重要 NPC 填写 `lore.speech_style` + `lore.sample_dialogues`（2~3 句原味代表台词）**  
> Engine V2 叙事提示词会直接把在场角色的 `speech_style` 与 `sample_dialogues` 作为「口吻锚点」提供给模型，能极大降低人物 OOC（串台词、同质化腔调）。

### 5.3 `inventory[]` 物品结构

| 字段 | 类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| `name` | string | **是** | 非空字符串。 |
| `quantity` | integer | 否 | 默认 `1`，范围 `1..9999`。 |
| `type` | string | 否 | 物品分类（如 `兵器 / 秘籍 / 丹药 / 信物 / 银两`）。 |
| `description` | string | 否 | 外观与用途简述。 |
| `origin` | string | 否 | 来源。 |
| `acquired_at` | string | 否 | 获得时间，如 `故事开始前`。 |

---

## 六、`worldbook` 世界书写作规范

```json
{
  "type": "location",
  "name": "活死人墓",
  "description": "位于终南山后山偏僻松林深处，本为王重阳抗金所建地宫，后归林朝英开创古墓派。入口隐于断龙石与乱石溪涧之后，内有寒玉床、玉蜂房、石棺秘道等机关，终年阴凉幽静。",
  "keywords": ["活死人墓", "古墓", "古墓派", "后山", "寒玉床", "断龙石", "玉蜂"],
  "related_characters": ["小龙女", "孙婆婆", "李莫愁"],
  "related_events": ["李莫愁闯古墓"],
  "related_locations": ["终南山", "重阳宫"],
  "is_secret": false,
  "known_by_player": true,
  "status": "幽闭静谧"
}
```

### 6.1 规范 `type`（必须使用英文小写规范值）

| `type` | 适用内容 |
| --- | --- |
| `location` | 具体地点、建筑、区域、秘境（如重阳宫、襄阳城、绝情谷）。 |
| `organization` | 门派、帮会、公司、朝廷机构、秘密结社。 |
| `item` | 拥有独立背景/规则的秘籍、神兵、毒药、核心线索物品。 |
| `event` | 历史渊源、正在酝酿的局势、**时代大事年表节点**（支持「活世界」背景演进）。 |
| `character` | 未进 `npcs` 名册的传说人物/幕后黑手，或某位核心人物的专题暗线档案。 |

### 6.2 关键词与秘密设计要点

1. **`keywords` 决定召回命中率**：放 4~8 个玩家或正文**真正会说出的自然词**（正式名、简称、俗称、强关联地名/招式名）。避免「江湖 / 城市 / 男人 / 事情」等宽泛词，否则每轮都会误触发挤占上下文。
2. **秘密隔离**：
   - `is_secret: true` + `known_by_player: false`：幕后真相（如真实杀父仇人、隐藏机关）。引擎会提供给模型保持因果严密，同时禁止在主角合理发现前通过旁白或内心直接剧透。
   - **安全红线**：绝对不要把任何真实 API Key、真实个人隐私写入设定文件。

---

## 七、`opening` 开局现场规范

```json
"opening": {
  "current_location": "终南山重阳宫演武场",
  "time_of_day": "南宋端平元年深秋 · 辰时初刻",
  "weather": "晨雾散尽，秋风微寒",
  "mood": "暗流涌动、屈辱压抑",
  "scene_description": "青石演武场四周松柏森森。赵志敬冷面立于台阶上，鹿清笃提着木剑逼近，当众催促杨过接招试手；一旁的甄志丙欲言又止，山后松林隐约传来细微蜂鸣。",
  "active_characters": ["赵志敬", "鹿清笃", "甄志丙"],
  "pending_events": [
    "应对鹿清笃的木剑逼战与赵志敬刁难",
    "留意后山松林传来的古墓玉蜂异动"
  ],
  "global_flags": {
    "年份": "公元1234年（端平元年）",
    "当前命线": "正史主线",
    "已引流次数": "0"
  }
}
```

### 写作要点

- `active_characters`：**仅写此刻与主角同处一室/同一视野的 NPC 实名**，且必须全都在 `npcs[]` 中已定义。
- `pending_events`：写 2~4 条**当下亟待回应的具体阻力或钩子**，不写空泛口号（如“开始冒险”）。Web/Android 首轮若无模型建议时会参考待办生成快捷芯片，每条尽量精炼（≤ 16 字可直接作为行动建议按钮展示）。
- `global_flags`：保存开局已成立的简短事实（键值均须为字符串），不要塞长段落。

---

## 八、进阶机制写作范式（实战验证）

### 范式 A：「软引导 N 次 → 彻底解绑自创沙盒」

如果你想写经典原著/既定主线题材，同时允许玩家自由偏离：

1. **在 `character_fields` 中定义两个 `dynamic` 追踪字段**（设在 `applies_to: "player"`）：
   - `story_mode`（`choice`，选项 `["正史主线", "偏离试探", "自创江湖"]`，`default_value: "正史主线"`，`update_mode: "dynamic"`）
   - `destiny_nudges`（`number`，范围 `0..3`，`default_value: "0"`，`unit: "次"`，`update_mode: "dynamic"`）
2. **在 `world_setting.lore.rules` 前 4 条写清状态机迁移规则**（每条 ≤ 140 字）：
   - 偏离主线时自然安排最多 3 次由浅入深的回归契机（第 1 次柔和传闻/偶遇 → 第 2 次突发交汇 → 第 3 次重大抉择），每次触发时 `destiny_nudges + 1`、`story_mode` 改为 `"偏离试探"`；
   - 顺势回归则 `story_mode` 恢复 `"正史主线"`；
   - 当 `destiny_nudges == 3` 后玩家仍拒绝回归，将 `story_mode` 切换为 `"自创江湖"`，此后不再强拉回主线，全面放开玩家自创江湖。

### 范式 B：「活世界」背景大事年表独立演进

即使主角离开原著舞台，世界依然在转动：

1. 在 `world_setting.lore.rules`（前 6 条内）加入一条总纲：*“进入自创江湖后，原著大事仍按时间节点在背景中独立发生，通过茶楼说书、邸报、行商传闻自然流露，主角不再是事件中心。”*
2. 在 `worldbook` 中按时间线拆分多条 `type: "event"` 条目（例如 `大事年表·其一`、`大事年表·其二`……），在 `description` 中写明**“无主角介入时的自然演化结果”**，并为每条配置高命中率关键词（地名、核心人物名、茶馆/客栈/传闻/消息/江湖）。

---

## 九、最小可直接导入骨架（Minimal Valid Template）

下面这份最小模板已严格满足全部校验规则，可直接复制到「导入故事 → 高级接入」验证：

```json
{
  "schema_version": 1,
  "world_setting": {
    "name": "青州烟雨录",
    "genre": "古风悬疑 / 江湖",
    "tech_level": "古代冷兵器与驿站书信时代",
    "magic_level": "传统武侠轻功内力，无神魔仙法",
    "tone": "写实、克制、重人情与因果",
    "forbidden": ["现代科技词汇", "无因果反转", "替主角做重大决定"],
    "description": "大宁永安三年深秋，运河重镇青州暗流涌动。漕帮、盐铁司与隐世门派围绕一份失踪账册展开角力。",
    "lore": {
      "era": "永安三年深秋",
      "premise": "账房出身的沈砚秋卷入漕运旧案，必须在七日内查清师父失踪真相。",
      "rules": [
        "时间连续推进，伤势与体力消耗必须产生真实后果。",
        "角色仅知晓自己亲历或经可信渠道听闻的信息，禁止全知剧透。"
      ],
      "narrative_style": "第三人称限知视角，白描动作与神态，对话贴合古风口语。"
    },
    "character_fields": [
      {
        "key": "stamina",
        "label": "精力",
        "description": "行动、奔波与交手消耗的体力精力",
        "group": "status",
        "value_type": "number",
        "min_value": 0,
        "max_value": 100,
        "default_value": "90",
        "unit": "点",
        "applies_to": "all",
        "display": "primary",
        "primary_for": "player",
        "update_mode": "dynamic",
        "order": 30
      },
      {
        "key": "stress",
        "label": "心神负荷",
        "description": "当下心理压力等级",
        "group": "status",
        "value_type": "choice",
        "options": ["安定", "轻微", "中等", "偏高", "紧绷"],
        "default_value": "轻微",
        "applies_to": "all",
        "display": "detail",
        "update_mode": "dynamic",
        "order": 31
      },
      {
        "key": "clue_progress",
        "label": "旧案线索",
        "description": "查明漕运账册与师父失踪真相的累计进展",
        "group": "ability",
        "value_type": "number",
        "min_value": 0,
        "max_value": 100,
        "default_value": "10",
        "unit": "%",
        "applies_to": "player",
        "display": "primary",
        "primary_for": "player",
        "update_mode": "dynamic",
        "order": 32
      },
      {
        "key": "risk",
        "label": "暴露凶险",
        "description": "被漕帮或官府暗桩盯上的危险程度",
        "group": "status",
        "value_type": "number",
        "min_value": 0,
        "max_value": 100,
        "default_value": "15",
        "unit": "%",
        "applies_to": "player",
        "display": "primary",
        "primary_for": "player",
        "update_mode": "dynamic",
        "order": 33
      }
    ]
  },
  "player": {
    "name": "沈砚秋",
    "age": 22,
    "gender": "男",
    "race": "人类",
    "class": "前盐铁司书吏",
    "personality": "心思缜密、克制寡言，对恩师极重情义。",
    "background": "自幼随账房先生周怀安学算学与识伪，三日前师父在码头离奇失踪。",
    "appearance": "青布直裰，指节沾着微淡墨痕，眼神沉静。",
    "skills": ["识伪核账", "过目不忘", "基础防身短打"],
    "custom_attributes": {
      "clue_progress": "10"
    },
    "lore": {
      "goals": ["查明恩师周怀安下落", "找回失踪的漕运暗账"],
      "speech_style": "言辞有礼克制，追问细节时直指要害。"
    },
    "physical_state": { "stamina": 90, "health": "良好", "injuries": [], "fatigue": "轻微", "hunger": "不饿", "pain": "无" },
    "mental_state": { "mood": "沉着警觉", "stress": "轻微", "focus": "核查师父留下的半页账单", "current_thoughts": "师父临走前把印信留在茶罐底，绝非寻常远行。" },
    "inventory": [
      { "name": "残缺漕运账页", "quantity": 1, "type": "线索", "description": "边缘被水渍浸润的半页密账。", "origin": "师父书房暗格", "acquired_at": "昨夜" }
    ]
  },
  "npcs": [
    {
      "name": "陆青禾",
      "age": 25,
      "gender": "女",
      "race": "人类",
      "occupation": "青州茶楼掌柜",
      "personality": "八面玲珑、嘴严心细，暗中掌握码头往来消息。",
      "background": "曾在盐铁司旧案中受过周怀安照拂。",
      "appearance": "素色褙子配木簪，常手执一把铜壶亲自斟茶。",
      "relationship_to_player": "旧识线人",
      "lore": {
        "speech_style": "半真半假、点到为止，喜欢借茶喻事。",
        "sample_dialogues": [
          "沈公子，隔墙有耳，这杯雨前龙井凉了可就失味了。",
          "码头上的风向变了，你要找的人，未必还在青州城里。"
        ],
        "secrets": ["三日前亲眼看见漕帮舵主亲自带人登上了周怀安的乌篷船"]
      },
      "physical_state": { "stamina": 85, "health": "良好", "injuries": [], "fatigue": "无", "hunger": "不饿", "pain": "无" },
      "mental_state": { "mood": "从容戒备", "stress": "轻微", "focus": "试探沈砚秋掌握了多少内情", "current_thoughts": "若官府真要查到底，茶楼也得早留后路。" },
      "inventory": []
    }
  ],
  "worldbook": [
    {
      "type": "location",
      "name": "听雨茶楼",
      "description": "位于青州运河老码头东侧二层木楼，三教九流汇聚，是打听漕运与官场风声的最佳去处。",
      "keywords": ["听雨茶楼", "茶楼", "老码头", "陆青禾", "打听消息"],
      "related_characters": ["陆青禾"],
      "related_events": ["周怀安失踪"],
      "related_locations": ["青州老码头"],
      "is_secret": false,
      "known_by_player": true,
      "status": "照常营业"
    }
  ],
  "opening": {
    "current_location": "听雨茶楼二楼雅间",
    "time_of_day": "永安三年十月初七 · 酉时",
    "weather": "细雨绵绵，江风微凉",
    "mood": "静谧试探、暗藏杀机",
    "scene_description": "窗外运河渔火点点，雨滴敲打青瓦。陆青禾将一盏热茶推到沈砚秋手边，压低声音示意楼下刚进来了两名漕帮暗桩。",
    "active_characters": ["陆青禾"],
    "pending_events": [
      "向陆青禾打听恩师失踪当夜的码头动静",
      "决定如何避开楼下漕帮暗桩的耳目"
    ],
    "global_flags": {
      "师父失踪天数": "3天"
    }
  }
}
```

---

## 十、交给 AI 批量生成剧本的提示词模板

将本文档附给 AI，并附带下面这段指令即可产出合规 JSON：

```text
请严格遵循附件中的《NovelChat 故事设定 JSON 导入写作规范（v1）》，为我创作一部主题为【填写你的题材/小说/世界观】、玩家扮演【填写主角姓名与身份】的互动故事 JSON：
1. 只输出一个合法 UTF-8 纯 JSON 对象（schema_version: 1），不要输出 Markdown 代码块标记或任何解释文字，总长度控制在 75,000 字符以内。
2. 主角与所有 NPC 必须使用唯一真实姓名，禁止任何泛称或编号称呼；opening.active_characters 必须全部存在于 npcs 中。
3. world_setting.character_fields 中为本题材定制 3 个首页 primary 指标与必要的 dynamic/event 自定义字段；所有原生内置字段写到原生槽位，严禁写进 custom_attributes；所有自定义字段必须先声明再写入 custom_attributes，description 控制在 50 字以内。
4. 每位核心 NPC 必须提供 lore.speech_style 与 2~3 条贴合人设的 lore.sample_dialogues。
5. 将地点、势力、核心物品、关键历史与年表拆分为独立 worldbook 条目，配齐高命中率自然关键词，并合理区分 is_secret 与 known_by_player。
```

---

## 十一、交付前自检清单 & 常见报错速查

### 自检清单
- [ ] 已去掉 ```` ```json ```` 包裹与尾随逗号，纯 JSON 语法合法，字符数 ≤ 80,000。
- [ ] `schema_version` 为整数 `1`；`world_setting.name` 与 `player.name` 非空。
- [ ] 主角与所有 NPC 全部实名、无重复、无泛称（无“路人/店小二/邻居A/胖商人”等）。
- [ ] `opening.active_characters` 100% 属于 `npcs[].name` 且不含主角。
- [ ] `custom_attributes` 中不含任何原生内置 key（如 `stamina / risk / stress / mood / favor`），且所有自定义 key 均已在 `character_fields` 中声明且值合法。
- [ ] 所有需要每轮同步更新的机制字段已设为 `update_mode: "dynamic"`，且对应规则写在 `world_setting.lore.rules` 前 6 条（每条 ≤ 140 字）。
- [ ] 重要 NPC 已补齐 `speech_style` 与 `sample_dialogues`。
- [ ] 已在 NovelChat「导入故事 → 高级接入」中点击校验并检查完整预览。

### 常见报错速查

| 报错信息 | 原因与修复方式 |
| --- | --- |
| `JSON 语法错误` | 检查末尾多余逗号、未转义双引号 `\"`、字符串内直接换行，或误粘贴了 ```` ```json ````。 |
| `player.name / npcs 中的“…”不是具体姓名` | 把身份写到 `class` / `occupation`，`name` 改为真实具体姓名。 |
| `opening.active_characters 中的“…”未在 npcs 中定义` | 核对两处姓名是否一字不差，或在 `npcs` 中补建该角色。 |
| `player.custom_attributes.xxx 没有对应的 character_fields 定义` | 要么漏在 `character_fields` 里声明 `xxx`，要么把原生内置 key（如 `stamina`、`risk`、`stress`）误写进了 `custom_attributes`。 |
| `character_fields[i].key 只能使用小写字母…` | `key` 只能用小写英文字母开头，仅含 `a-z`、`0-9`、`_`。 |
| `某字段剧情中始终不自动更新` | 检查该字段是否设成了 `manual` 或 `event`（改为 `dynamic`），并确保其 `description` ≤ 60 字、规则已写入 `world_setting.lore.rules` 前 6 条。 |
