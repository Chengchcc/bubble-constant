#!/usr/bin/env bun
/**
 * Dual-Gate Chapter Verifier for《同构》（Isomorphic）(`style_telemetry` + `writing-craft`).
 *
 * Runs both:
 *   1. 6-Layer Style & Anti-Westernized-CN Telemetry (21 checks from novel-chapter-pipeline)
 *   2. Writing-Craft Quantitative Gates (8 checks from /root/.agents/skills/writing-craft)
 *
 * Usage:
 *   bun scripts/verify-chapters.ts [drafts/vol1-ch01.md ...] [--write-telemetry]
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

interface Hit {
  line: number;
  match: string;
}

function isSceneBreak(trimmed: string): boolean {
  return /^(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,}$/.test(trimmed);
}

function countCjk(text: string): number {
  return (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
}

function std(vals: number[]): number {
  if (vals.length === 0) return 0;
  const m = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.sqrt(vals.reduce((a, x) => a + (x - m) ** 2, 0) / vals.length);
}

function extractNarrative6Grams(narrative: string): Set<string> {
  const skip = [
    '林舟',
    '苏漫',
    '周野',
    '沈怀安',
    '糖糖',
    '澜图',
    '冷湖',
    '三十七',
    '二十四',
    '显示器',
    '三叶结',
    '平环',
    '阵列柜',
    '克拉拉',
    '卢卡斯',
    '半扭环',
  ];
  const segs = narrative
    .replace(/[^\u4e00-\u9fff]+/g, ' ')
    .trim()
    .split(/\s+/);
  const out = new Set<string>();
  for (const seg of segs) {
    if (seg.length < 6) continue;
    for (let i = 0; i <= seg.length - 6; i++) {
      const g = seg.slice(i, i + 6);
      if (skip.some((s) => g.includes(s))) continue;
      out.add(g);
    }
  }
  return out;
}

const root = resolve(import.meta.dir, '..');
const args = process.argv.slice(2);
const writeTelemetry = args.includes('--write-telemetry');
const fileArgs = args.filter((a) => !a.startsWith('--'));

const draftsDir = join(root, 'drafts');
const targetFiles =
  fileArgs.length > 0
    ? fileArgs.map((f) => resolve(root, f))
    : readdirSync(draftsDir)
        .filter((f) => /^vol\d+-ch\d+\.md$/.test(f))
        .sort()
        .map((f) => join(draftsDir, f));

const allDraftFiles = readdirSync(draftsDir)
  .filter((f) => /^vol\d+-ch\d+\.md$/.test(f))
  .sort();

let totalWords = 0;
let totalStyleOver = 0;
let totalCraftOver = 0;

for (const full of targetFiles) {
  const fileName = basename(full);
  const draftRel = `drafts/${fileName}`;
  const raw = readFileSync(full, 'utf8');
  const lines = raw.split(/\r?\n/);

  const h1s = lines.filter((l) => /^#\s+/.test(l)).length;
  const subs = lines.filter((l) => /^#{2,6}\s+/.test(l)).length;

  const bodyLines = lines
    .map((l) => l.trim())
    .filter((l) => l !== '' && !l.startsWith('#') && !isSceneBreak(l));
  const body = bodyLines.join('\n');
  const totalChars = body.replace(/\s+/g, '').length;
  totalWords += totalChars;

  const paraLens = bodyLines.map((p) => p.replace(/\s+/g, '').length);
  const avgPara = paraLens.reduce((a, b) => a + b, 0) / Math.max(1, paraLens.length);
  const sents = body
    .split(/[。！？]+/)
    .map((s) => s.replace(/\s+/g, ''))
    .filter((s) => s.length > 0);
  const sentLens = sents.map((s) => s.length);
  const avgSent = sentLens.reduce((a, b) => a + b, 0) / Math.max(1, sentLens.length);
  const stdSent = std(sentLens);
  const dialogParas = bodyLines.filter((p) => p.includes('「')).length;
  const dialogParaPct = (dialogParas * 100) / Math.max(1, bodyLines.length);

  const narrative = body.replace(/「[^」]*」|“[^”]*”/g, '');
  const narLen = Math.max(1, narrative.replace(/\s+/g, '').length);
  const visual1k =
    ((narrative.match(/[光红绿黑白暗亮灰蓝黄影屏眼看盯望扫映闪]/g) ?? []).length * 1000) / narLen;
  const auditory1k =
    ((narrative.match(/声|响|嗡|沙沙|滴答|低鸣|咔|啪|咚|笑|喊|咳|哑/g) ?? []).length * 1000) /
    narLen;
  const tactile1k =
    ((narrative.match(/[热冷烫凉湿干硬软沉滑震汗抖紧痛发麻黏糙]/g) ?? []).length * 1000) / narLen;

  const motifHits = {
    topo: (body.match(/平环|半扭|三叶|莫比乌斯|拓扑|镜像|旋向|手性|拧|翻面|收口|点云/g) ?? [])
      .length,
    cost: (
      body.match(/房租|电费|电表|商贷|工资|十二万|十五万|三万六|拉闸|清库|签字|合同|账|油费|路费/g) ??
      []
    ).length,
    erasure: (body.match(/噪点|清洗|抹掉|擦掉|覆写|格式化|退货|淘汰|废铁|删掉/g) ?? []).length,
  };
  const activeMotifs = Object.values(motifHits).filter((v) => v > 0).length;

  const scan = (re: RegExp, narrativeOnly: boolean): Hit[] => {
    const hits: Hit[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = (lines[i] ?? '').trim();
      if (!line || line.startsWith('#') || isSceneBreak(line)) continue;
      const target = narrativeOnly ? line.replace(/「[^」]*」|“[^”]*”/g, '') : line;
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
      for (const m of target.matchAll(g)) {
        hits.push({ line: i + 1, match: m[0] });
      }
    }
    return hits;
  };

  const midDialog = scan(/「[^」]+[，。！？]」[^「。！？\n]{1,6}(?:说|道|问|喊|低声|补|笑)[，,]\s*「/, false);
  const jiuDao = scan(/久到/, false);
  const dangShi = scan(/当[^，。！？\n]{2,16}(?:的时候|时)/, true);
  const falseLimbs = scan(
    /(?:进行|做出|作出|展开|实施|存在着|具有着|某种程度上|一定程度上|可读性|灵活性|前瞻性|知名度)/,
    true,
  );
  const bannedAi = scan(
    /硬生生|硬是|生生|莫名地?|仿佛|似乎|一丝|一抹|一缕|不禁|不由得|缓缓|渐渐|隐隐|某种说不出的/,
    false,
  );
  const retiredCliche = scan(/腿在水泥地上刮|低头看了一眼|三十七只结还在/, false);
  const scriptJargon = scan(
    /(?:大特写|特写镜头|特写里|中近景|中景|近景|远景|全景镜头|景别|运镜|画外音|画框外|切镜|Shot\s*\d)/i,
    true,
  );
  const bei = scan(/被[\u4e00-\u9fff]/, true);
  const ta = scan(/它们?/, true);
  const ba = scan(/把[\u4e00-\u9fff]/, true);
  const xiang = scan(/(?<![镜图影像肖好])像(?![素的])[\u4e00-\u9fff]/, true);
  const doubleDe = scan(/[^，。！？\n「」]{2,14}的[^，。！？\n「」]{2,14}的/, true);

  // Cross-chapter 6-gram repeats
  const curGrams = extractNarrative6Grams(narrative);
  const prevCounts = new Map<string, string[]>();
  for (const f of allDraftFiles) {
    if (`drafts/${f}` === draftRel) continue;
    const otherNar = readFileSync(join(draftsDir, f), 'utf8').replace(/「[^」]*」|“[^”]*”/g, '');
    const otherGrams = extractNarrative6Grams(otherNar);
    for (const g of curGrams) {
      if (otherGrams.has(g)) {
        const arr = prevCounts.get(g) ?? [];
        arr.push(f.replace(/\.md$/, ''));
        prevCounts.set(g, arr);
      }
    }
  }
  const repeatPhrases = [...prevCounts.entries()]
    .filter(([, cs]) => cs.length >= 2)
    .map(([g, cs]) => `「${g}」(${cs.join(',')})`);

  const styleChecks = [
    { name: 'H1/小标题结构', pass: h1s === 1 && subs === 0, detail: `H1=${h1s}, sub=${subs}` },
    { name: '英文中插对话', pass: midDialog.length === 0, detail: `${midDialog.length}/0` },
    { name: '久到翻译体', pass: jiuDao.length === 0, detail: `${jiuDao.length}/0` },
    {
      name: '禁用AI词',
      pass: bannedAi.length === 0,
      detail: `${bannedAi.length}/0 ${bannedAi.map((h) => `L${h.line}「${h.match}」`).join(',')}`,
    },
    {
      name: '封存模板复读',
      pass: retiredCliche.length === 0,
      detail: `${retiredCliche.length}/0 ${retiredCliche.map((h) => `L${h.line}「${h.match}」`).join(',')}`,
    },
    {
      name: '剧本腔术语',
      pass: scriptJargon.length === 0,
      detail: `${scriptJargon.length}/0`,
    },
    { name: '当…的时候/时', pass: dangShi.length === 0, detail: `${dangShi.length}/0` },
    { name: '虚义动词/伪术语', pass: falseLimbs.length === 0, detail: `${falseLimbs.length}/0` },
    { name: '叙述段「被」', pass: bei.length <= 4, detail: `${bei.length}/4` },
    { name: '叙述段「它/它们」', pass: ta.length <= 4, detail: `${ta.length}/4` },
    { name: '叙述段「把」', pass: ba.length <= 10, detail: `${ba.length}/10` },
    { name: '叙述段「像」明喻', pass: xiang.length <= 4, detail: `${xiang.length}/4` },
    { name: '「的…的」双层定语', pass: doubleDe.length <= 3, detail: `${doubleDe.length}/3` },
    { name: '段均字数', pass: avgPara >= 55 && avgPara <= 85, detail: `${avgPara.toFixed(1)}` },
    { name: '句长均值', pass: avgSent >= 24 && avgSent <= 36, detail: `${avgSent.toFixed(1)}` },
    { name: '句长标准差', pass: stdSent >= 14, detail: `${stdSent.toFixed(1)}` },
    {
      name: '对话段占比',
      pass: dialogParaPct >= 35 && dialogParaPct <= 55,
      detail: `${dialogParaPct.toFixed(1)}%`,
    },
    { name: '听觉感官密度', pass: auditory1k >= 4.0, detail: `${auditory1k.toFixed(1)}/k` },
    { name: '触觉感官密度', pass: tactile1k >= 5.0, detail: `${tactile1k.toFixed(1)}/k` },
    { name: '母题轴线覆盖', pass: activeMotifs >= 2, detail: `${activeMotifs}/3` },
    {
      name: '跨章6-gram复读',
      pass: repeatPhrases.length <= 2,
      detail: `${repeatPhrases.length} ${repeatPhrases.slice(0, 4).join('、')}`,
    },
  ];

  // Gate 2: writing-craft gates
  const narExclam = scan(/！|!/, true);
  const sudden = scan(/突然|忽然|猛地|蓦地/, false);
  const vagueMotif = scan(/不知怎的|不知为何|莫名其妙|说不清为什么|鬼使神差/, false);
  const hollowInt = scan(/非常|极其|(?<![零一二三四五六七八九十百千万点])十分(?!钟|之)|无比|格外/, false);
  const povSelfFace = scan(
    /我(?:的)?(?:神色|眼神|脸色|表情|目光一凛|嘴角勾起|露出[^\s，。]{0,4}笑)/,
    true,
  );
  const fancyTags = scan(
    /(?:咆哮|怒吼|冷笑|苦笑|反诘|揶揄|喃喃|厉声|叹息|尖叫|低吼)道|地(?:说道|问道|答道|喊道)/,
    true,
  );
  const semicolons = scan(/；/, false);
  const adjacentQuotes = scan(/」\s*「|”\s*“/, false);

  const dialogIThink: Hit[] = [];
  const asYouKnowBob: Hit[] = [];
  const longQuotes: Hit[] = [];
  const longSents: Hit[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim();
    if (!line || line.startsWith('#') || isSceneBreak(line)) continue;
    for (const part of line.split(/[。！？!?…]+/)) {
      const cjk = countCjk(part);
      if (cjk > 95) longSents.push({ line: i + 1, match: `${cjk}字` });
    }
    for (const m of line.matchAll(/「([^」]+)」|“([^”]+)”/g)) {
      const q = m[1] ?? m[2] ?? '';
      const qLen = countCjk(q);
      if (qLen > 115) longQuotes.push({ line: i + 1, match: `${qLen}字` });
      if (/我认为|我觉得|依我看|在我看来/.test(q)) {
        dialogIThink.push({ line: i + 1, match: '我认为/觉得' });
      }
      if (/如你所知|你应该清楚|众所周知|别忘了我们|你也知道我们/.test(q)) {
        asYouKnowBob.push({ line: i + 1, match: '共识科普' });
      }
    }
  }

  const craftChecks = [
    {
      name: '叙述层感叹号(80/20克制)',
      pass: narExclam.length === 0,
      detail: `${narExclam.length}/0 ${narExclam.map((h) => `L${h.line}`).join(',')}`,
    },
    {
      name: '突发拐杖词(突然/猛地<=2)',
      pass: sudden.length <= 2,
      detail: `${sudden.length}/2 ${sudden.map((h) => `L${h.line}「${h.match}」`).join(',')}`,
    },
    {
      name: '动机含糊词(不知怎的)',
      pass: vagueMotif.length === 0,
      detail: `${vagueMotif.length}/0`,
    },
    {
      name: '空洞程度词(非常/极其/无比/格外)',
      pass: hollowInt.length === 0,
      detail: `${hollowInt.length}/0 ${hollowInt.map((h) => `L${h.line}「${h.match}」`).join(',')}`,
    },
    {
      name: 'POV自视表情越界',
      pass: povSelfFace.length === 0,
      detail: `${povSelfFace.length}/0`,
    },
    {
      name: '台词弱化/鲍勃科普腔',
      pass: dialogIThink.length === 0 && asYouKnowBob.length === 0,
      detail: `${dialogIThink.length + asYouKnowBob.length}/0`,
    },
    {
      name: '单段引号独白(<=115字)',
      pass: longQuotes.length === 0,
      detail: `${longQuotes.length}/0 ${longQuotes.map((h) => `L${h.line}(${h.match})`).join(',')}`,
    },
    {
      name: '抢戏副词对话标签',
      pass: fancyTags.length === 0,
      detail: `${fancyTags.length}/0 ${fancyTags.map((h) => `L${h.line}「${h.match}」`).join(',')}`,
    },
    {
      name: '分号防硬拼(<=10)',
      pass: semicolons.length <= 10,
      detail: `${semicolons.length}/10`,
    },
    {
      name: '单段多人台词堆叠(」「==0)',
      pass: adjacentQuotes.length === 0,
      detail: `${adjacentQuotes.length}/0 ${adjacentQuotes.map((h) => `L${h.line}`).join(',')}`,
    },
    {
      name: '超长句墙(>95字==0)',
      pass: longSents.length === 0,
      detail: `${longSents.length}/0 ${longSents.map((h) => `L${h.line}(${h.match})`).join(',')}`,
    },
  ];

  const styleOver = styleChecks.filter((c) => !c.pass);
  const craftOver = craftChecks.filter((c) => !c.pass);
  totalStyleOver += styleOver.length;
  totalCraftOver += craftOver.length;

  console.log(
    `[${fileName}] 字数=${totalChars} | 段均=${avgPara.toFixed(1)} | 句长=${avgSent.toFixed(1)}±${stdSent.toFixed(1)} | 对话=${dialogParaPct.toFixed(1)}% | 视/听/触=${visual1k.toFixed(1)}/${auditory1k.toFixed(1)}/${tactile1k.toFixed(1)} | 被/把/它/像=${bei.length}/${ba.length}/${ta.length}/${xiang.length} | styleOver=${styleOver.length} | craftOver=${craftOver.length}`,
  );
  for (const f of styleOver) {
    console.log(`  [STYLE OVER] ${f.name}: ${f.detail}`);
  }
  for (const f of craftOver) {
    console.log(`  [CRAFT OVER] ${f.name}: ${f.detail}`);
  }
}

console.log(
  `\nSUMMARY: CHAPTERS=${targetFiles.length} | TOTAL_WORDS=${totalWords} | STYLE_OVER=${totalStyleOver} | CRAFT_OVER=${totalCraftOver}`,
);

if (writeTelemetry && existsSync(draftsDir)) {
  const chapters = allDraftFiles.map((f) => {
    const raw = readFileSync(join(draftsDir, f), 'utf8');
    const bodyLines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== '' && !l.startsWith('#') && !isSceneBreak(l));
    const body = bodyLines.join('\n');
    const chars = body.replace(/\s+/g, '').length;
    const avgPara = Number(
      (
        bodyLines.reduce((a, p) => a + p.replace(/\s+/g, '').length, 0) /
        Math.max(1, bodyLines.length)
      ).toFixed(1),
    );
    const sentLens = body
      .split(/[。！？]+/)
      .map((s) => s.replace(/\s+/g, '').length)
      .filter((n) => n > 0);
    const avgSent = Number(
      (sentLens.reduce((a, b) => a + b, 0) / Math.max(1, sentLens.length)).toFixed(1),
    );
    const stdSent = Number(std(sentLens).toFixed(1));
    const dialogParaPct = Number(
      ((bodyLines.filter((p) => p.includes('「')).length * 100) / Math.max(1, bodyLines.length)).toFixed(
        1,
      ),
    );
    const nar = body.replace(/「[^」]*」|“[^”]*”/g, '');
    const narLen = Math.max(1, nar.replace(/\s+/g, '').length);
    return {
      chapterId: f.replace(/\.md$/, ''),
      chars,
      paras: bodyLines.length,
      avgPara,
      avgSent,
      stdSent,
      dialogParaPct,
      sensoryPer1k: {
        visual: Number(
          (((nar.match(/[光红绿黑白暗亮灰蓝黄影屏眼看盯望扫映闪]/g) ?? []).length * 1000) / narLen).toFixed(
            1,
          ),
        ),
        auditory: Number(
          (((nar.match(/声|响|嗡|沙沙|滴答|低鸣|咔|啪|咚|笑|喊|咳|哑/g) ?? []).length * 1000) / narLen).toFixed(
            1,
          ),
        ),
        tactile: Number(
          (((nar.match(/[热冷烫凉湿干硬软沉滑震汗抖紧痛发麻黏糙]/g) ?? []).length * 1000) / narLen).toFixed(
            1,
          ),
        ),
      },
      westernized: {
        bei: (nar.match(/被[\u4e00-\u9fff]/g) ?? []).length,
        ba: (nar.match(/把[\u4e00-\u9fff]/g) ?? []).length,
        ta: (nar.match(/它们?/g) ?? []).length,
        xiang: (nar.match(/(?<![镜图影像肖好])像(?![素的])[\u4e00-\u9fff]/g) ?? []).length,
      },
    };
  });
  mkdirSync(join(root, 'reports'), { recursive: true });
  writeFileSync(
    join(root, 'reports', 'style-telemetry.json'),
    `${JSON.stringify({ updatedAt: new Date().toISOString(), baselineChapter: 'vol1-ch01', chapters }, null, 2)}\n`,
    'utf8',
  );
  console.log('Updated reports/style-telemetry.json');
}

if (totalStyleOver > 0 || totalCraftOver > 0) {
  process.exit(1);
}
