"""Mục "Biến điệu" trong tab Phát âm (2026-12-21). Idempotent: chạy lại sẽ thay phần đã chèn.
Dùng: python3 sandhi_patch.py   (tự tạo clip Meijia cho từ mới vào web/audio và D.aud)
"""
import json, re, os, hashlib, subprocess
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'web')
idx = os.path.join(WEB, 'index.html')
s = open(idx, encoding='utf-8').read()

# ----------------------------------------------------------------- data
# mỗi ví dụ: [chữ Hán, pinyin viết, pinyin đọc thực tế, nghĩa]
SD = [
 {'id': 'tom', 'name': 'Tóm tắt',
  'rows': [
   ['Thanh 3 + thanh 3', 'Chữ đầu đọc thành thanh 2', '你好 nǐ hǎo → ní hǎo'],
   ['Ba thanh 3 liền nhau', 'Chia nhóm theo nghĩa; nói nhanh thì các chữ trước đều thành thanh 2', '我很好 → wó hén hǎo'],
   ['Thanh 3 + thanh 1, 2, 4, nhẹ', 'Chỉ đọc nửa thanh 3 (xuống thấp, không lên lại)', '好吃 hǎochī, 很忙 hěn máng'],
   ['不 + thanh 4', 'bù → bú', '不是 bú shì, 不要 bú yào'],
   ['不 ở giữa A不A', 'bù → bu (thanh nhẹ)', '是不是 shì bu shì'],
   ['一 + thanh 4 (và 個)', 'yī → yí', '一個 yí ge, 一共 yígòng'],
   ['一 + thanh 1, 2, 3', 'yī → yì', '一杯 yì bēi, 一起 yìqǐ'],
   ['一 khi đếm, số thứ tự, đứng cuối', 'giữ yī', '十一 shíyī, 第一 dì yī'],
   ['一 giữa động từ lặp V一V', 'yī → yi (thanh nhẹ)', '看一看 kàn yi kàn'],
   ['Thanh nhẹ', 'Đọc ngắn, nhẹ; cao độ phụ thuộc chữ trước', '媽媽 māma, 謝謝 xièxie'],
   ['啊 sau vần khác nhau', 'biến thành ya / wa / na (tham khảo)', '好啊 → hǎo wa'],
  ]},
 {'id': 't33', 'name': 'Thanh 3 + thanh 3',
  'rule': 'Hai chữ thanh 3 đứng liền nhau thì chữ thứ nhất đọc thành <b>thanh 2</b>, chữ thứ hai giữ thanh 3. Pinyin vẫn viết dấu thanh 3, chỉ khi đọc mới đổi.',
  'when': 'Gặp rất nhiều: 你好, 很好, 可以, 所以, 老闆, 水果... Đây là biến điệu quan trọng nhất, phải đọc đúng ngay từ bài 1.',
  'notes': ['Chữ thứ hai đọc thanh 3 đầy đủ (xuống rồi lên) khi đứng cuối câu, hoặc nửa thanh 3 khi còn chữ khác theo sau.',
            'Từ có chữ thứ hai là thanh nhẹ nhưng gốc thanh 3 (小姐, 想想) cũng đổi chữ đầu thành thanh 2.'],
  'ex': [['你好', 'nǐ hǎo', 'ní hǎo', 'xin chào'], ['很好', 'hěn hǎo', 'hén hǎo', 'rất tốt'], ['可以', 'kěyǐ', 'kéyǐ', 'có thể'],
         ['所以', 'suǒyǐ', 'suóyǐ', 'cho nên'], ['老闆', 'lǎobǎn', 'láobǎn', 'ông chủ'], ['水果', 'shuǐguǒ', 'shuíguǒ', 'trái cây'],
         ['洗澡', 'xǐzǎo', 'xízǎo', 'tắm'], ['小姐', 'xiǎojiě', 'xiáojiě', 'cô, tiểu thư'], ['想想', 'xiǎng xiǎng', 'xiáng xiǎng', 'nghĩ thử'],
         ['我有', 'wǒ yǒu', 'wó yǒu', 'tôi có'], ['你也好', 'nǐ yě hǎo', 'ní yé hǎo', 'bạn cũng khỏe']]},
 {'id': 't333', 'name': 'Ba thanh 3 trở lên',
  'rule': 'Khi có ba (hoặc nhiều) chữ thanh 3 liền nhau, chia câu thành các <b>nhóm nghĩa</b> rồi áp dụng quy tắc 3 + 3 trong từng nhóm. Nói nhanh, tự nhiên thì thường đọc tất cả thành thanh 2, chỉ chữ cuối giữ thanh 3.',
  'when': 'Câu ngắn kiểu 我很好, 我也想, 我想買... rất hay gặp trong hội thoại.',
  'notes': ['Nhóm 2 + 1 (hai chữ trước là một từ): đọc 2 - 2 - 3. Ví dụ 洗澡水: xí zǎo → xí záo shuǐ.',
            'Nhóm 1 + 2 (chữ đầu đứng riêng): chữ đầu chỉ đọc nửa thanh 3 hoặc thanh 2, rồi 2 - 3. Ví dụ 小老闆: xiǎo láobǎn.',
            'Khi chưa chắc: ngắt nhịp theo nghĩa (我也 | 想買), mỗi nhịp đọc theo quy tắc 3 + 3.'],
  'ex': [['我很好', 'wǒ hěn hǎo', 'wó hén hǎo', 'tôi rất khỏe'], ['我也想', 'wǒ yě xiǎng', 'wó yé xiǎng', 'tôi cũng muốn'],
         ['我想買', 'wǒ xiǎng mǎi', 'wó xiáng mǎi', 'tôi muốn mua'], ['小老闆', 'xiǎo lǎobǎn', 'xiǎo láobǎn', 'ông chủ nhỏ'],
         ['我也想買', 'wǒ yě xiǎng mǎi', 'wó yé xiáng mǎi', 'tôi cũng muốn mua'], ['你可以走', 'nǐ kěyǐ zǒu', 'ní kéyí zǒu', 'bạn có thể đi']]},
 {'id': 'half', 'name': 'Nửa thanh 3',
  'rule': 'Thanh 3 đứng trước <b>thanh 1, thanh 2, thanh 4 hoặc thanh nhẹ</b> thì chỉ đọc nửa đầu: hạ giọng xuống thấp (2 → 1) rồi chuyển luôn sang chữ sau, <b>không lên lại</b>. Chỉ khi đứng một mình hoặc cuối câu mới đọc đủ (xuống rồi lên).',
  'when': 'Hầu như mọi chữ thanh 3 trong câu đều đọc nửa thanh 3. Người Việt hay đọc thành dấu hỏi đầy đủ nên nghe nặng và chậm.',
  'notes': ['Mẹo: thanh 3 trong câu gần giống dấu nặng kéo dài của tiếng Việt, thấp và trầm.'],
  'ex': [['好吃', 'hǎochī', 'hǎochī', 'ngon'], ['老師', 'lǎoshī', 'lǎoshī', 'thầy giáo'], ['很忙', 'hěn máng', 'hěn máng', 'rất bận'],
         ['你來', 'nǐ lái', 'nǐ lái', 'bạn đến'], ['我是', 'wǒ shì', 'wǒ shì', 'tôi là'], ['有空', 'yǒu kòng', 'yǒu kòng', 'rảnh'],
         ['你們', 'nǐmen', 'nǐmen', 'các bạn'], ['喜歡', 'xǐhuān', 'xǐhuān', 'thích']]},
 {'id': 'bu', 'name': 'Biến điệu của 不',
  'rule': '不 gốc là thanh 4 (bù). Đứng trước một chữ <b>thanh 4</b> thì đọc <b>bú</b> (thanh 2). Đứng trước thanh 1, 2, 3 thì giữ <b>bù</b>. Đứng giữa câu hỏi A不A thì đọc nhẹ <b>bu</b>.',
  'when': 'Mỗi khi phủ định: 不是, 不要, 不去, 不對... và trong câu hỏi chính phản 是不是, 要不要, 好不好.',
  'notes': ['Giáo trình viết luôn dấu đã biến điệu: 不是 bú shì, 不客氣 bú kèqi.',
            'Chữ sau là thanh nhẹ nhưng gốc thanh 4 cũng đổi: 不是 (是 shì thanh 4) → bú shì.',
            'Trong 對不起 (xin lỗi) 不 đọc nhẹ: duìbuqǐ.'],
  'ex': [['不是', 'bù shì', 'bú shì', 'không phải'], ['不要', 'bù yào', 'bú yào', 'không muốn'], ['不對', 'bù duì', 'bú duì', 'không đúng'],
         ['不貴', 'bù guì', 'bú guì', 'không đắt'], ['不去', 'bù qù', 'bú qù', 'không đi'], ['不客氣', 'bù kèqi', 'bú kèqi', 'không có gì'],
         ['不喝', 'bù hē', 'bù hē', 'không uống (giữ nguyên)'], ['不來', 'bù lái', 'bù lái', 'không đến (giữ nguyên)'], ['不好', 'bù hǎo', 'bù hǎo', 'không tốt (giữ nguyên)'],
         ['是不是', 'shì bù shì', 'shì bu shì', 'có phải không'], ['要不要', 'yào bù yào', 'yào bu yào', 'có muốn không'], ['好不好', 'hǎo bù hǎo', 'hǎo bu hǎo', 'được không'],
         ['喜不喜歡', 'xǐ bù xǐhuān', 'xǐ bu xǐhuān', 'có thích không'], ['對不起', 'duì bù qǐ', 'duìbuqǐ', 'xin lỗi']]},
 {'id': 'yi', 'name': 'Biến điệu của 一',
  'rule': '一 gốc là <b>yī</b>. Trước chữ <b>thanh 4</b> (và trước 個 ge vốn là thanh 4) đọc <b>yí</b>. Trước chữ <b>thanh 1, 2, 3</b> đọc <b>yì</b>. Giữa động từ lặp (看一看) đọc nhẹ <b>yi</b>.',
  'when': 'Mỗi khi 一 đi với lượng từ hoặc từ khác: 一個, 一杯, 一起, 一點, 一共, 一定, 一樣...',
  'notes': ['Giữ yī khi: đếm số (一、二、三), số thứ tự (第一), trong con số (十一, 一百零一 yìbǎi líng yī: chữ 一 cuối giữ yī), ngày tháng và số tầng (一月 yī yuè, 一號 yī hào, 一樓 yī lóu), 星期一, và khi đứng cuối từ (統一).',
            '一萬 yí wàn (萬 thanh 4), 一千 yìqiān (千 thanh 1), 一百 yìbǎi (百 thanh 3).'],
  'ex': [['一個', 'yī ge', 'yí ge', 'một cái'], ['一共', 'yīgòng', 'yígòng', 'tổng cộng'], ['一定', 'yīdìng', 'yídìng', 'nhất định'],
         ['一樣', 'yīyàng', 'yíyàng', 'giống nhau'], ['一下', 'yīxià', 'yíxià', 'một chút'], ['一萬', 'yī wàn', 'yí wàn', 'mười nghìn'],
         ['一杯', 'yī bēi', 'yì bēi', 'một ly'], ['一天', 'yī tiān', 'yì tiān', 'một ngày'], ['一年', 'yī nián', 'yì nián', 'một năm'],
         ['一起', 'yīqǐ', 'yìqǐ', 'cùng nhau'], ['一點', 'yīdiǎn', 'yìdiǎn', 'một chút'], ['一百', 'yī bǎi', 'yìbǎi', 'một trăm'],
         ['看一看', 'kàn yī kàn', 'kàn yi kàn', 'xem thử'], ['想一想', 'xiǎng yī xiǎng', 'xiǎng yi xiǎng', 'nghĩ một chút'],
         ['十一', 'shíyī', 'shíyī', 'mười một (giữ nguyên)'], ['第一', 'dì yī', 'dì yī', 'thứ nhất (giữ nguyên)'], ['一月', 'yī yuè', 'yī yuè', 'tháng một (giữ nguyên)'],
         ['星期一', 'xīngqí yī', 'xīngqíyī', 'thứ hai (giữ nguyên)']]},
 {'id': 'qing', 'name': 'Thanh nhẹ',
  'rule': 'Thanh nhẹ đọc <b>ngắn, nhẹ, nhanh</b>, không đánh dấu. Cao độ của nó tùy chữ đứng trước: sau thanh 1 hơi thấp (媽媽), sau thanh 2 ở giữa (房子), sau thanh 3 <b>cao hơn</b> (姐姐), sau thanh 4 thấp nhất (謝謝).',
  'when': 'Trợ từ cuối câu (嗎, 呢, 吧, 了, 啊), trợ từ 的, 得; hậu tố 們, 子; lượng từ 個; chữ thứ hai trong từ lặp (媽媽, 哥哥, 謝謝, 看看).',
  'notes': ['Tiếng Trung ở Đài Loan đọc thanh nhẹ ít hơn đại lục. Giáo trình giữ thanh gốc ở nhiều từ: 先生 xiānshēng, 學生 xuéshēng, 喜歡 xǐhuān, 朋友 péngyǒu, 知道 zhīdào. Đọc theo pinyin của giáo trình.',
            'Thanh 3 đứng trước thanh nhẹ đọc nửa thanh 3, nên thanh nhẹ phía sau nghe cao lên: 姐姐 jiějie, 我們 wǒmen.'],
  'ex': [['媽媽', 'māma', 'māma', 'mẹ'], ['哥哥', 'gēge', 'gēge', 'anh trai'], ['房子', 'fángzi', 'fángzi', 'ngôi nhà'], ['姐姐', 'jiějie', 'jiějie', 'chị gái'],
         ['我們', 'wǒmen', 'wǒmen', 'chúng tôi'], ['謝謝', 'xièxie', 'xièxie', 'cảm ơn'], ['你好嗎', 'nǐ hǎo ma', 'ní hǎo ma', 'bạn khỏe không'],
         ['我的', 'wǒ de', 'wǒ de', 'của tôi'], ['一個', 'yí ge', 'yí ge', 'một cái'], ['看看', 'kàn kan', 'kàn kan', 'xem xem'],
         ['先生', 'xiānshēng', 'xiānshēng', 'ông, ngài (Đài Loan giữ thanh)'], ['喜歡', 'xǐhuān', 'xǐhuān', 'thích (Đài Loan giữ thanh)']]},
 {'id': 'a', 'name': 'Biến âm của 啊',
  'rule': 'Trợ từ 啊 (a) cuối câu dính vào âm cuối của chữ đứng trước nên đổi cách đọc: sau <b>a, e, i, o, ü</b> đọc <b>ya</b>; sau <b>u, ao, ou</b> đọc <b>wa</b>; sau <b>-n</b> đọc <b>na</b>; sau <b>-ng</b> đọc <b>nga</b>.',
  'when': 'Câu cảm thán, đồng ý: 好啊, 來啊, 對啊, 看啊. Phần này để tham khảo (ngoài giáo trình), nghe nhiều sẽ tự quen.',
  'notes': ['Có khi viết luôn bằng chữ khác: 呀 ya, 哇 wa, 哪 na. Ví dụ: 好哇, 來呀.'],
  'ex': [['好啊', 'hǎo a', 'hǎo wa', 'được đấy'], ['來啊', 'lái a', 'lái ya', 'đến đi'], ['去啊', 'qù a', 'qù ya', 'đi đi'],
         ['對啊', 'duì a', 'duì ya', 'đúng vậy'], ['看啊', 'kàn a', 'kàn na', 'nhìn kìa'], ['走啊', 'zǒu a', 'zǒu wa', 'đi thôi'], ['行啊', 'xíng a', 'xíng nga', 'được chứ']]},
 {'id': 'er', 'name': 'Âm cuốn lưỡi 兒',
  'rule': 'Ở Bắc Kinh, nhiều từ thêm đuôi 兒 và đọc cuốn lưỡi (-r). Tiếng Trung ở Đài Loan và giáo trình này hầu như <b>không dùng</b>, chỉ cần nghe hiểu.',
  'when': 'Khi xem phim, nói chuyện với người miền Bắc Trung Quốc. Ở Đài Loan nói 一點, 哪裡, 這裡.',
  'notes': ['Đọc: giữ vần, cuối âm uốn đầu lưỡi lên. Chữ 兒 không thành âm tiết riêng.'],
  'ex': [['一點兒', 'yìdiǎn ér', 'yìdiǎnr', 'một chút (Đài Loan: 一點)'], ['哪兒', 'nǎ ér', 'nǎr', 'ở đâu (Đài Loan: 哪裡)'], ['這兒', 'zhè ér', 'zhèr', 'ở đây (Đài Loan: 這裡)']]},
]

# ----------------------------------------------------------------- audio
TAG = '<script id="dd-data" type="application/json">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i)
D = json.loads(s[i:j])
key = lambda t: ''.join(c for c in t if '\u3400' <= c <= '\u9fff')
SUB = {'行啊': '型啊', '對不起': '對不起'}
made = 0
for sec in SD:
    for e in sec.get('ex', []):
        k = key(e[0])
        if k in D['aud']: continue
        fid = hashlib.md5(k.encode()).hexdigest()[:10]
        fn = os.path.join(WEB, 'audio', fid + '.m4a')
        if not os.path.exists(fn):
            subprocess.run(['say', '-v', 'Meijia', '-o', fn, '--file-format=m4af', '--data-format=aac@22050', SUB.get(e[0], e[0])], check=True)
            made += 1
        D['aud'][k] = fid
HANR = re.compile(r'[\u3400-\u9fff]+')
for sec in SD:
    for txt in [sec.get('rule', ''), sec.get('when', '')] + sec.get('notes', []):
        for run in HANR.findall(txt):
            if run in D['aud']: continue
            fid = hashlib.md5(run.encode()).hexdigest()[:10]
            fn = os.path.join(WEB, 'audio', fid + '.m4a')
            if not os.path.exists(fn):
                subprocess.run(['say', '-v', 'Meijia', '-o', fn, '--file-format=m4af', '--data-format=aac@22050', run], check=True); made += 1
            D['aud'][run] = fid
D['sandhi'] = SD
s = s[:i] + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + s[j:]

# ----------------------------------------------------------------- JS
M1, M2 = '/* sandhi-v1 start */', '/* sandhi-v1 end */'
JS = M1 + r'''
const SDQ = {st: null};
const sdz = h => String(h).replace(/([\u3400-\u9fff]+)/g, '<span class="gw" data-act="say" data-text="$1"><span class="zh">$1</span></span>');
function sdRow(e){
  const [zh, w, r, vi] = e; const same = w === r;
  return `<div class="sdrow">${playBtn(zh)}<span class="zh sdzh">${zh}</span><span class="sdpy">${same ? `<b>${pyHTML(r)}</b>` : `<span class="muted"><s>${esc(w)}</s></span> → <b>${pyHTML(r)}</b>`}</span><span class="small ab">${abHTML(r)}</span><span class="small muted sdvi">${esc(vi)}</span></div>`;
}
function sandhiBody(){
  const secs = D.sandhi; const cur = view.sd || 'tom';
  const nav = `<div class="sdnav">${secs.map(x => `<button class="btn sm" data-act="sdSec" data-k="${x.id}" aria-pressed="${cur === x.id}">${x.name}</button>`).join('')}<button class="btn sm pri" data-act="sdSec" data-k="quiz" aria-pressed="${cur === 'quiz'}">Luyện đọc biến điệu</button></div>`;
  let body = '';
  if (cur === 'quiz') body = sdQuizHTML();
  else if (cur === 'tom') {
    const t = secs[0];
    body = `<div class="card"><h3>Tóm tắt tất cả quy tắc biến điệu</h3><p class="small muted">Pinyin trong sách viết theo thanh gốc (riêng 不 và 一 giáo trình viết luôn dấu đã đổi). Khi đọc phải đổi theo các quy tắc dưới đây. Bấm tên quy tắc ở trên để xem giải thích và ví dụ có âm thanh.</p>
      <div class="tbl-x"><table class="fjtable sdtbl"><thead><tr><th>Trường hợp</th><th>Cách đọc</th><th>Ví dụ</th></tr></thead><tbody>${t.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card" style="margin-top:14px"><h3>Nghe nhanh các ví dụ tiêu biểu</h3>${[['你好','nǐ hǎo','ní hǎo','xin chào'],['我很好','wǒ hěn hǎo','wó hén hǎo','tôi rất khỏe'],['不是','bù shì','bú shì','không phải'],['是不是','shì bù shì','shì bu shì','có phải không'],['一個','yī ge','yí ge','một cái'],['一杯','yī bēi','yì bēi','một ly'],['看一看','kàn yī kàn','kàn yi kàn','xem thử']].map(sdRow).join('')}</div>`;
  } else {
    const x = secs.find(y => y.id === cur) || secs[1];
    body = `<div class="card sdcard gram"><h3>${x.name}</h3>
      <div class="gsh">Quy tắc</div><p>${sdz(x.rule)}</p>
      <div class="sduse"><div class="gsh">Khi nào gặp</div><p>${sdz(x.when)}</p></div>
      ${x.notes && x.notes.length ? `<div class="sdnote"><div class="gsh">Lưu ý</div><ul>${x.notes.map(n => `<li>${sdz(n)}</li>`).join('')}</ul></div>` : ''}
      <div class="row" style="justify-content:space-between;margin-top:10px"><div class="gsh">Ví dụ (viết → đọc)</div><button class="btn sm" data-act="sdAll">▶ Nghe lần lượt</button></div>
      ${x.ex.map(sdRow).join('')}</div>`;
  }
  return `<p class="lead" style="margin-bottom:10px">Tất cả các cách biến điệu trong tiếng Trung: thanh 3, 不, 一, thanh nhẹ, 啊 và âm 兒. Mỗi ví dụ ghi pinyin viết trong sách (gạch ngang) và cách đọc thực tế; bấm ▶ hoặc bấm vào chữ Hán để nghe.</p>` + nav + body;
}
function sdItems(){ const out = []; D.sandhi.forEach(x => (x.ex || []).forEach(e => { if (e[1] !== e[2] && ['t33','t333','bu','yi','a'].includes(x.id)) out.push(e); })); return out; }
function sdVariants(w, r){
  const V = {a:'aāáǎà', e:'eēéěè', i:'iīíǐì', o:'oōóǒò', u:'uūúǔù', 'ü':'üǖǘǚǜ'}; const find = ch => Object.values(V).find(v => v.includes(ch));
  const out = new Set([r, w]);
  const a = [...r], b = [...w];
  if (a.length === b.length) for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) { const v = find(a[k]); if (v) for (const c of v) { const t = a.slice(); t[k] = c; out.add(t.join('')); } }
  const arr = [...out]; const rest = arr.filter(x => x !== r).sort(() => Math.random() - .5).slice(0, 3);
  return [r, ...rest].sort(() => Math.random() - .5);
}
function sdQuizNew(){ const it = sdItems().sort(() => Math.random() - .5).slice(0, 12); SDQ.st = {it, i: 0, ok: 0, pick: null, opts: sdVariants(it[0][1], it[0][2])}; }
function sdQuizHTML(){
  if (!SDQ.st) sdQuizNew();
  const st = SDQ.st;
  if (st.i >= st.it.length) return `<div class="card"><h3>Kết quả: ${st.ok}/${st.it.length}</h3><p>${st.ok === st.it.length ? 'Tuyệt vời, đọc đúng tất cả!' : 'Xem lại các quy tắc ở trên rồi làm lại nhé.'}</p><button class="btn pri" data-act="sdQnew">Làm lại</button></div>`;
  const e = st.it[st.i];
  return `<div class="card"><div class="small muted">Câu ${st.i + 1}/${st.it.length} · đúng ${st.ok}</div>
    <div class="qprompt" data-nosay="1" style="margin:10px 0"><div class="zh big">${e[0]}</div><div class="muted">Viết: <b>${esc(e[1])}</b> · ${esc(e[3])}</div><div class="small muted">Khi nói thực tế đọc thế nào?</div></div>
    <div class="opts">${st.opts.map((o, k) => `<button class="opt ${st.pick != null ? (o === e[2] ? 'right' : st.pick === k ? 'wrong' : '') : ''}" data-act="sdQ" data-i="${k}" ${st.pick != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    ${st.pick != null ? `<div class="row" style="margin-top:10px;justify-content:space-between"><span>${st.opts[st.pick] === e[2] ? '✓ Đúng' : '✗ Chưa đúng, đọc là <b>' + esc(e[2]) + '</b>'} ${playBtn(e[0])}</span><button class="btn pri" data-act="sdQnext">Câu tiếp →</button></div>` : ''}</div>`;
}
''' + M2
if M1 in s:
    s = re.sub(re.escape(M1) + r'.*?' + re.escape(M2), lambda m: JS, s, flags=re.S)
else:
    k = s.index('function padHTML(s){'); s = s[:k] + JS + '\n' + s[k:]

# sub-tab list
s = s.replace("['tone','Thanh điệu'],['ini','Thanh mẫu (21)']", "['tone','Thanh điệu'],['sandhi','Biến điệu'],['ini','Thanh mẫu (21)']") if "['sandhi','Biến điệu']" not in s else s
s = s.replace("['rule','Biến điệu & cách viết']", "['rule','Cách viết pinyin']")
# branch
if "view.pa === 'sandhi'" not in s:
    s = s.replace("  } else if (view.pa === 'rule') {", "  } else if (view.pa === 'sandhi') {\n    body = sandhiBody();\n  } else if (view.pa === 'rule') {", 1)
# rule tab: drop the three old sandhi cards, keep pinyin rules
a = s.find("<div class=\"card\"><h3>Biến điệu thanh 3</h3>")
b = s.find("<div class=\"card\"><h3>Quy tắc viết pinyin</h3>")
if a != -1 and b != -1 and a < b:
    s = s[:a] + "<div class=\"card\"><h3>Biến điệu</h3><p class=\"small\">Toàn bộ quy tắc biến điệu (thanh 3, 不, 一, thanh nhẹ, 啊, 兒) kèm ví dụ nghe và bài luyện nằm ở mục <button class=\"btn sm\" data-act=\"pa\" data-k=\"sandhi\">Biến điệu</button>.</p></div>\n      " + s[b:]
# actions
if "case 'sdSec'" not in s:
    s = s.replace("    case 'pa': view.pa = t.dataset.k; render(); break;",
      "    case 'pa': view.pa = t.dataset.k; render(); break;\n"
      "    case 'sdSec': view.sd = t.dataset.k; if (t.dataset.k === 'quiz') SDQ.st = null; render(); break;\n"
      "    case 'sdAll': { const x = D.sandhi.find(y => y.id === view.sd); if (x) (async () => { for (const e of x.ex) { await say(e[0], {queue: true}); await new Promise(r => setTimeout(r, 350)); } })(); break; }\n"
      "    case 'sdQ': { const st = SDQ.st; if (st.pick != null) break; st.pick = +t.dataset.i; const e = st.it[st.i]; if (st.opts[st.pick] === e[2]) st.ok++; say(e[0]); render(); break; }\n"
      "    case 'sdQnext': { const st = SDQ.st; st.i++; st.pick = null; if (st.i < st.it.length) st.opts = sdVariants(st.it[st.i][1], st.it[st.i][2]); render(); break; }\n"
      "    case 'sdQnew': sdQuizNew(); render(); break;", 1)

# CSS
C1, C2 = '/* sandhi-css start */', '/* sandhi-css end */'
CSS = C1 + r'''
.sdnav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.sdnav .btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.sdrow{display:grid;grid-template-columns:auto auto 1fr;grid-template-areas:"p z y" "p z a" "p z v";column-gap:12px;align-items:center;padding:8px 0;border-top:1px dashed var(--line)}
.sdrow .play{grid-area:p}.sdrow .sdzh{grid-area:z;font-size:24px}.sdrow .sdpy{grid-area:y}.sdrow .ab{grid-area:a}.sdrow .sdvi{grid-area:v}
.sdcard p{margin:0 0 6px;line-height:1.6}.sdcard .gsh{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--accent);margin:8px 0 4px}
.sduse{background:var(--accent-soft);border-radius:10px;padding:4px 12px;margin:8px 0}
.sdnote{border-left:3px solid #F59E0B;padding-left:10px}.sdnote .gsh{color:#B45309}.sdnote ul{margin:0;padding-left:18px;line-height:1.6}
.sdtbl td{vertical-align:top}
.hide-ab .sdrow .ab{display:none}
''' + C2
if C1 in s:
    s = re.sub(re.escape(C1) + r'.*?' + re.escape(C2), lambda m: CSS, s, flags=re.S)
else:
    k = s.index('</style>'); s = s[:k] + CSS + '\n' + s[k:]

open(idx, 'w', encoding='utf-8').write(s)
sw = os.path.join(WEB, 'sw.js'); t = open(sw).read()
t = re.sub(r"(const V\s*=\s*['\"])([^'\"]+)(['\"])", lambda m: m.group(1) + 'dd-a1-' + str(int(__import__('time').time())) + m.group(3), t, 1)
open(sw, 'w').write(t)
print('ok, new clips', made, 'sections', len(SD))
