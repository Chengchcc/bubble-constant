# 视觉设定集（Visual Bible）

## 元信息

| 字段 | 值 |
|---|---|
| id | `visual-bible` |
| 身份标签 | 正式设定（美术与视觉参考；含后续卷视觉概念，**严禁**将第 10/12/16 章未发生情节提前剧透给当前连载章节包） |
| 依据 | `STORY_BIBLE.md` · `wiki/characters/*.md` |
| 生成引擎 | 即梦 **Seedream 5.5 · 2K**（CrewDesk `美术设定` Worker 产出） |
| 在线画布 | [《气泡常量》视觉设定集](https://jimeng.jianying.com/ai-tool/ai-canvas/8a9abb65-abf6-46a8-9a1e-5ee558552d9f) |
| Canvas UUID | `8a9abb65-abf6-46a8-9a1e-5ee558552d9f` |

---

## 一、统一视觉基调（硬约束）

- **时代与影调**：2027 年当代中国现实主义硬科幻电影质感（35mm 变形宽银幕胶片颗粒、自然冷暖光对比），**严禁**赛博朋克霓虹、二次元画风、医院 X 光扫描机或三体串味元素。
- **潜空间视觉语言**：暗色 3D 屏幕中由点云收敛而成的发光拓扑结构——单侧半扭环（莫比乌斯环）、规整平环、双扭环、三叶结。
- **跨场景一致性规范**：后续新增场景、章节插图或视频（Seedance 2.5）必须沿用同一画布 `8a9abb65-abf6-46a8-9a1e-5ee558552d9f`，通过 `--ref node:<Node ID>` 与提示词 `{{node:<Node ID>}}` 锁定下方角色节点。

---

## 二、核心角色设定图（3:4 · 2K）

| 角色 | 人物卡 | 画布锁定 Node ID | 视觉锚点 | 设定图 |
|---|---|---|---|---|
| **林舟** | [lin-zhou.md](characters/lin-zhou.md) | `node_2dkhxkvnd8` | 细框眼镜、灰工作夹克与工牌、金色半扭莫比乌斯点云暗屏 | ![林舟](../assets/characters/lin-zhou.jpg) |
| **苏漫** | [su-man.md](characters/su-man.md) | `node_az4yw3zzj9` | 低丸子头、深色工装衬衫、白色纸质莫比乌斯半扭环、机房冷光 | ![苏漫](../assets/characters/su-man.jpg) |
| **沈怀安** | [shen-huai-an.md](characters/shen-huai-an.md) | `node_7g3qyv00es` | 两鬓微白、深色毛呢大衣配白衬衫、旧笔记与拓扑草图玻璃白板 | ![沈怀安](../assets/characters/shen-huai-an.jpg) |
| **周野** | [zhou-ye.md](characters/zhou-ye.md) | `node_kk62dcmppb` | 土星印花黑 T + 深色冲锋衣、高原天文台星空与深空巡天屏 | ![周野](../assets/characters/zhou-ye.jpg) |
| **唐棠** | [tang-tang.md](characters/tang-tang.md) | `node_4kh6qyd0pb` | 低马尾、白大褂内搭深绿毛衣、青色 3D 蛋白折叠结构平板 | ![唐棠](../assets/characters/tang-tang.jpg) |
| **陈景明** | `STORY_BIBLE.md#四` | `node_437krx5gfd` | 军绿翻毛棉大衣、搪瓷热茶缸、成摞编号深空硬盘、冷湖高原穹顶 | ![陈景明](../assets/characters/chen-jingming.jpg) |

---

## 三、关键情节概念剧照（16:9 · 2K）

> 以下场景均在即梦画布中显式引用对应角色 Node ID 生成，保持跨场景人物一致性。标注「后续计划概念」的剧照仅供视觉统筹，严禁提前泄入前序章节包。

### 1. 第一卷第 1 章 · 深夜叠图半扭环（正文事实）
- **画布节点**：`node_0m6x0g0xqh` ｜ **引用角色**：`node_2dkhxkvnd8`（林舟）
- **画面**：高校深夜机房，金色潜在空间半扭环点云与冷蓝色人类前额叶 fMRI 神经流形精确对齐。

![第1章·深夜叠图半扭环](../assets/scenes/ch01-half-twist-overlap.jpg)

### 2. 第二卷第 8 章 · 地下室拓扑动物园（早期视觉概念）
- **画布节点**：`node_sgw2v07xx7` ｜ **引用角色**：`node_2dkhxkvnd8`（林舟）、`node_az4yw3zzj9`（苏漫）
- **画面**：雷雨夜城北废弃矿场 24 张裸板显卡阵前，并排旧屏呈现拓扑点云（正文已定稿为六块旧屏、自由演化遭本地空间硬件绝育后以代码铁箍锁死梯度留 37 具静态死标本）。

![第8章·地下室拓扑动物园](../assets/scenes/ch08-topology-zoo.jpg)

### 3. 第三卷第 10 章 · 平环亮起绿灯（早期视觉概念）
- **画布节点**：`node_2af54nhcbe` ｜ **引用角色**：`node_2dkhxkvnd8`（林舟）、`node_az4yw3zzj9`（苏漫）、`node_kk62dcmppb`（周野）
- **画面**：全墙红警报错，唯独角落 `1 号平环标本` 亮起翡翠绿收敛波形与深空星系轨迹；周野死死攥住林舟肩膀，苏漫在机架旁回头。

![第10章·平环亮起绿灯](../assets/scenes/ch10-flat-ring-green.jpg)

### 4. 第三卷第 12 章 · 墙上裂开的夜空（早期视觉概念）
- **画布节点**：`node_t8ewdwseqk` ｜ **引用角色**：`node_437krx5gfd`（陈景明）、`node_2dkhxkvnd8`（林舟）、`node_az4yw3zzj9`（苏漫）、`node_kk62dcmppb`（周野）
- **画面**：青海冷湖 4000 米高原观测站黎明机房（早期概念图为全天幕，正文定稿为 28 张 A3 拼满北墙），显影深蓝（Vega 本地巡天蒸馏版，含太阳系）→ 犬牙交错灰带 → 暗红（1 号平环标本，西侧）与东北 30 亿+几格琥珀（3 号三叶结标本），外围大片实测星系三套全瞎的死沉炭黑盲区。

![第12章·墙上裂开的夜空（早期概念图）](../assets/scenes/ch12-bubble-wall.jpg)

### 5. 第五卷第 16 章 · 寒夜窗上的第六瓣霜花（后续计划概念）
- **画布节点**：`node_4gnjpt1ayf` ｜ **引用角色**：`node_2dkhxkvnd8`（林舟）
- **画面**：极寒深夜书房月光，窗玻璃六角六十度对称生长的六瓣霜花、指尖纸质莫比乌斯环与暗处桌上未签字的《劳动合同》。

![第16章·寒夜窗上的第六瓣霜花](../assets/scenes/ch16-sixth-frost-petal.jpg)

---

## 四、概念预告短片（Seedance 2.5 · 720P · 含配音与音效）

### 1. 院线级五幕概念预告片（20s · `m2v` 7 图多模态参考 · 主推）
- **画布节点**：`node_77ms96cpz4`（[即梦在线画布预览](https://jimeng.jianying.com/ai-tool/ai-canvas/8a9abb65-abf6-46a8-9a1e-5ee558552d9f)）
- **引用节点**：`node_0m6x0g0xqh`（Ch.1）· `node_az4yw3zzj9`（苏漫）· `node_7g3qyv00es`（沈怀安）· `node_sgw2v07xx7`（Ch.8）· `node_2af54nhcbe`（Ch.10）· `node_t8ewdwseqk`（Ch.12）· `node_4gnjpt1ayf`（Ch.16）
- **五幕剪辑**：红队警报咬死半扭环 → 苏漫折环 / 沈怀安护栏警告 → 闪电劈亮 24 卡拓扑动物园 / 死标本平环骤绿 → 冷湖 4000m 裂开的夜空残图与大片全瞎盲区 → 骤静六瓣霜花 + 黑屏银白片名《气泡常量》。
- **本地视频文件**：[`assets/scenes/trailer-bubble-constant-20s.mp4`](../assets/scenes/trailer-bubble-constant-20s.mp4)

### 2. 首尾帧概念先导片（8s · `first_last_frame`）
- **画布节点**：`node_fjn007c2gj`（[即梦在线画布预览](https://jimeng.jianying.com/ai-tool/ai-canvas/8a9abb65-abf6-46a8-9a1e-5ee558552d9f)）
- **首尾帧连线**：`node_0m6x0g0xqh`（第 1 章·深夜叠图半扭环）→ `node_t8ewdwseqk`（第 12 章·墙上裂开的夜空）
- **本地视频文件**：[`assets/scenes/teaser-bubble-constant.mp4`](../assets/scenes/teaser-bubble-constant.mp4)
